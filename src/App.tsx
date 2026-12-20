import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  Loader2,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  LabelSheetCanvas,
  getSheetPages,
} from './components/LabelSheetCanvas';
import { LabelItemEditor } from './components/LabelItemEditor';
import type {
  FdaAllergenId,
  HbbLabelFormState,
  HostContext,
  HostTier,
  LabelItem,
  LabelLayoutId,
  LabelMode,
  PaperSize,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_COTTAGE_NOTICE,
  DEFAULT_FORM_STATE,
  LAYOUT_MAP,
  LAYOUT_OPTIONS,
  MAX_ORDER_ITEMS,
  SAMPLE_ORDER_ITEMS,
  THEME_OPTIONS,
  TOOL_SLUG,
  TOOL_SUBTITLE,
  TOOL_TITLE,
  createBlankOrderItem,
  sanitizeFormState,
} from './data/labelPresets';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const INPUT_CLASS =
  'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

function toSafeFilename(businessName: string, layoutId: LabelLayoutId): string {
  const base = businessName.trim();
  if (!base) {
    return `${TOOL_SLUG}.pdf`;
  }
  const slug = `${base}-${layoutId}-labels`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );

  const {
    paperSize,
    layoutId,
    labelMode,
    showCutLines,
    themeId,
    businessName,
    businessContact,
    showCottageNotice,
    cottageNoticeText,
    sharedKitchenNote,
    batchLabel,
    orderItems,
  } = formState;

  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    () => formState.orderItems[0]?.id ?? ''
  );

  // Keep selectedOrderId valid whenever orderItems change
  const activeOrderItem = useMemo(() => {
    if (orderItems.length === 0) {
      return null;
    }
    return (
      orderItems.find((item) => item.id === selectedOrderId) ?? orderItems[0]
    );
  }, [orderItems, selectedOrderId]);

  const activeOrderIndex = useMemo(() => {
    if (!activeOrderItem) {
      return -1;
    }
    return orderItems.findIndex((item) => item.id === activeOrderItem.id);
  }, [orderItems, activeOrderItem]);

  const pageCount = useMemo(() => getSheetPages(formState).length, [formState]);
  const activeLayout = LAYOUT_MAP[layoutId];

  const updateFormField = useCallback(
    <K extends keyof HbbLabelFormState>(
      field: K,
      value: HbbLabelFormState[K]
    ) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const updateBatchField = useCallback(
    <K extends keyof LabelItem>(field: K, value: LabelItem[K]) => {
      setFormState((prev) => ({
        ...prev,
        batchLabel: {
          ...prev.batchLabel,
          [field]: value,
        },
      }));
    },
    [setFormState]
  );

  const toggleBatchAllergen = useCallback(
    (allergenId: FdaAllergenId) => {
      setFormState((prev) => {
        const exists = prev.batchLabel.allergens.includes(allergenId);
        const nextAllergens = exists
          ? prev.batchLabel.allergens.filter((id) => id !== allergenId)
          : [...prev.batchLabel.allergens, allergenId];
        return {
          ...prev,
          batchLabel: {
            ...prev.batchLabel,
            allergens: nextAllergens,
          },
        };
      });
    },
    [setFormState]
  );

  const clearBatchAllergens = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      batchLabel: {
        ...prev.batchLabel,
        allergens: [],
      },
    }));
  }, [setFormState]);

  const updateOrderField = useCallback(
    <K extends keyof LabelItem>(
      orderId: string,
      field: K,
      value: LabelItem[K]
    ) => {
      setFormState((prev) => ({
        ...prev,
        orderItems: prev.orderItems.map((item) =>
          item.id === orderId ? { ...item, [field]: value } : item
        ),
      }));
    },
    [setFormState]
  );

  const toggleOrderAllergen = useCallback(
    (orderId: string, allergenId: FdaAllergenId) => {
      setFormState((prev) => ({
        ...prev,
        orderItems: prev.orderItems.map((item) => {
          if (item.id !== orderId) {
            return item;
          }
          const exists = item.allergens.includes(allergenId);
          return {
            ...item,
            allergens: exists
              ? item.allergens.filter((id) => id !== allergenId)
              : [...item.allergens, allergenId],
          };
        }),
      }));
    },
    [setFormState]
  );

  const clearOrderAllergens = useCallback(
    (orderId: string) => {
      setFormState((prev) => ({
        ...prev,
        orderItems: prev.orderItems.map((item) =>
          item.id === orderId ? { ...item, allergens: [] } : item
        ),
      }));
    },
    [setFormState]
  );

  const [hostContext, setHostContext] =
    useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (
        event.requestId &&
        active?.requestId &&
        event.requestId !== active.requestId
      ) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ??
            'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback(
    (pageIndex: number, el: SVGSVGElement | null) => {
      svgRefs.current[pageIndex] = el;
    },
    []
  );

  const handleAddOrder = useCallback(() => {
    if (orderItems.length >= MAX_ORDER_ITEMS) {
      showToast({
        tone: 'info',
        title: 'Maximum orders reached',
        detail: `You can include up to ${MAX_ORDER_ITEMS} orders per printable batch.`,
      });
      return;
    }
    const nextItem = createBlankOrderItem(orderItems.length);
    setFormState((prev) => ({
      ...prev,
      orderItems: [...prev.orderItems, nextItem],
    }));
    setSelectedOrderId(nextItem.id);
  }, [orderItems.length, setFormState, showToast]);

  const handleDuplicateOrder = useCallback(
    (source: LabelItem) => {
      if (orderItems.length >= MAX_ORDER_ITEMS) {
        showToast({
          tone: 'info',
          title: 'Maximum orders reached',
          detail: `You can include up to ${MAX_ORDER_ITEMS} orders per printable batch.`,
        });
        return;
      }
      const match = source.orderNumber.match(/(\d+)$/);
      const nextNum = match
        ? source.orderNumber.replace(
            /(\d+)$/,
            String(Number(match[1]) + 1).padStart(match[1].length, '0')
          )
        : `#${1041 + orderItems.length}`;
      const cloned: LabelItem = {
        ...source,
        id: `ord-${Date.now()}-${orderItems.length}`,
        orderNumber: nextNum,
        allergens: [...source.allergens],
      };
      setFormState((prev) => {
        const idx = prev.orderItems.findIndex((item) => item.id === source.id);
        const nextList = [...prev.orderItems];
        nextList.splice(idx >= 0 ? idx + 1 : nextList.length, 0, cloned);
        return { ...prev, orderItems: nextList };
      });
      setSelectedOrderId(cloned.id);
    },
    [orderItems.length, setFormState, showToast]
  );

  const handleDeleteOrder = useCallback(
    (orderId: string) => {
      setFormState((prev) => {
        const idx = prev.orderItems.findIndex((item) => item.id === orderId);
        const nextList = prev.orderItems.filter((item) => item.id !== orderId);
        const fallbackItem = nextList[Math.max(0, idx - 1)] ?? nextList[0];
        setSelectedOrderId(fallbackItem?.id ?? '');
        return {
          ...prev,
          orderItems: nextList,
        };
      });
    },
    [setFormState]
  );

  const handleLoadSampleOrders = useCallback(() => {
    const freshSamples = SAMPLE_ORDER_ITEMS.map((item) => ({
      ...item,
      allergens: [...item.allergens],
    }));
    setFormState((prev) => ({
      ...prev,
      orderItems: freshSamples,
    }));
    setSelectedOrderId(freshSamples[0].id);
    showToast({
      tone: 'info',
      title: 'Sample orders loaded',
      detail: 'Loaded 6 bakery customer orders with varied FDA allergens.',
    });
  }, [setFormState, showToast]);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    setSelectedOrderId(DEFAULT_FORM_STATE.orderItems[0]?.id ?? '');
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail:
        'Restored default bakery labels, 6-up pouch grid, US Letter, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null
      ? devTierOverride
      : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(businessName, layoutId);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (
          !isExportingRef.current ||
          activeExportRef.current?.requestId !== requestId
        ) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail:
              'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (
          !isExportingRef.current ||
          activeExportRef.current?.requestId !== requestId
        ) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import(
                './utils/devPdfExport'
              );
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (
                !isExportingRef.current ||
                activeExportRef.current?.requestId !== requestId
              ) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (
                !isExportingRef.current ||
                activeExportRef.current?.requestId !== requestId
              ) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail:
                  'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, {
            once: true,
          });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">
        Paper Size
      </span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2
          className="w-4 h-4 text-slate-200 shrink-0 animate-spin"
          aria-hidden="true"
        />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download
          className="w-4 h-4 text-slate-200 shrink-0"
          aria-hidden="true"
        />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Sheet Layout & Mode */}
      <section aria-labelledby="section-layout" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-layout" className="text-xs font-semibold text-slate-900">
            1. Sheet Layout &amp; Mode
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Multi-layout selector */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Label Grid Size
          </span>
          <div
            role="group"
            aria-label="Label layout grid"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80"
          >
            {LAYOUT_OPTIONS.map((opt) => {
              const selected = layoutId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateFormField('layoutId', opt.id)}
                  className={`min-h-[34px] px-2 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    selected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 font-tabular leading-snug">
            {activeLayout.slotsPerPage} labels/sheet ·{' '}
            {paperSize === 'a4'
              ? activeLayout.approxSizeMm
              : activeLayout.approxSizeIn}{' '}
            · {activeLayout.bestFor}
          </p>
        </div>

        {/* Population Mode */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Label Mode
          </span>
          <div
            role="group"
            aria-label="Label population mode"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80"
          >
            {(
              [
                { id: 'batch', label: 'Single Batch' },
                { id: 'orders', label: 'Order List' },
              ] as { id: LabelMode; label: string }[]
            ).map((opt) => {
              const selected = labelMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateFormField('labelMode', opt.id)}
                  className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    selected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 leading-snug">
            {labelMode === 'batch'
              ? `Repeats one product label across all ${activeLayout.slotsPerPage} slots on the sheet.`
              : `Prints unique customer orders (${orderItems.length} ${orderItems.length === 1 ? 'order' : 'orders'} · ${pageCount} ${pageCount === 1 ? 'sheet' : 'sheets'}).`}
          </p>
        </div>

        {/* Cut Lines Checkbox */}
        <label className="flex items-center gap-2.5 pt-0.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showCutLines}
            onChange={(e) => updateFormField('showCutLines', e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-slate-900 accent-slate-900 cursor-pointer"
          />
          <span className="text-xs font-medium text-slate-700">
            Show dashed trim guides &amp; corner crop ticks
          </span>
        </label>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Shop & Cottage Food Compliance */}
      <section aria-labelledby="section-shop" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-shop" className="text-xs font-semibold text-slate-900">
            2. Shop &amp; Cottage Food Notice
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Shared on all labels
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="business-name"
              className="text-xs font-medium text-slate-700"
            >
              Business / Home Kitchen Name
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {businessName.length}/60
            </span>
          </div>
          <input
            id="business-name"
            type="text"
            value={businessName}
            maxLength={60}
            onChange={(e) => updateFormField('businessName', e.target.value)}
            placeholder="Cedar & Crumb Home Bakery"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="business-contact"
              className="text-xs font-medium text-slate-700"
            >
              Location, Handle, or Website
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {businessContact.length}/60
            </span>
          </div>
          <input
            id="business-contact"
            type="text"
            value={businessContact}
            maxLength={60}
            onChange={(e) => updateFormField('businessContact', e.target.value)}
            placeholder="@cedarandcrumb · Portland, OR"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="shared-kitchen"
              className="text-xs font-medium text-slate-700"
            >
              Shared Kitchen Notice (Optional)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {sharedKitchenNote.length}/100
            </span>
          </div>
          <input
            id="shared-kitchen"
            type="text"
            value={sharedKitchenNote}
            maxLength={100}
            onChange={(e) =>
              updateFormField('sharedKitchenNote', e.target.value)
            }
            placeholder="Tree nuts, peanuts & sesame handled in kitchen"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-2 pt-0.5">
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showCottageNotice}
                onChange={(e) =>
                  updateFormField('showCottageNotice', e.target.checked)
                }
                className="w-4 h-4 rounded border-slate-300 text-slate-900 accent-slate-900 cursor-pointer"
              />
              <span className="text-xs font-medium text-slate-700">
                Include Cottage Food Disclaimer
              </span>
            </label>
            {showCottageNotice &&
            cottageNoticeText !== DEFAULT_COTTAGE_NOTICE ? (
              <button
                type="button"
                onClick={() =>
                  updateFormField('cottageNoticeText', DEFAULT_COTTAGE_NOTICE)
                }
                className="text-[11px] font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                Restore default
              </button>
            ) : null}
          </div>

          {showCottageNotice ? (
            <div className="space-y-1">
              <div className="flex items-center justify-end">
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {cottageNoticeText.length}/180
                </span>
              </div>
              <textarea
                id="cottage-notice"
                aria-label="Cottage food disclaimer text"
                rows={2}
                value={cottageNoticeText}
                maxLength={180}
                onChange={(e) =>
                  updateFormField('cottageNoticeText', e.target.value)
                }
                placeholder={DEFAULT_COTTAGE_NOTICE}
                className="w-full px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-y leading-relaxed"
              />
            </div>
          ) : null}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Label Content / Customer Orders */}
      {labelMode === 'batch' ? (
        <section aria-labelledby="section-label-details" className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="section-label-details"
              className="text-xs font-semibold text-slate-900"
            >
              3. Product &amp; Allergen Details
            </h2>
            <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
              Fills {activeLayout.slotsPerPage} labels
            </span>
          </div>

          <LabelItemEditor
            item={batchLabel}
            idPrefix="batch"
            onChange={updateBatchField}
            onToggleAllergen={toggleBatchAllergen}
            onClearAllergens={clearBatchAllergens}
          />
        </section>
      ) : (
        <section aria-labelledby="section-order-list" className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="section-order-list"
              className="text-xs font-semibold text-slate-900"
            >
              3. Customer Order List
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSampleOrders}
                className="text-[11px] font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap inline-flex items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Samples</span>
              </button>
              <button
                type="button"
                onClick={handleAddOrder}
                disabled={orderItems.length >= MAX_ORDER_ITEMS}
                className="min-h-[28px] px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Order</span>
              </button>
            </div>
          </div>

          {orderItems.length === 0 ? (
            <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 text-center space-y-2.5">
              <p className="text-xs text-slate-600 leading-relaxed">
                No customer orders yet. Unused label slots print as clean
                write-in frames, or add your first order below.
              </p>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleAddOrder}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Add First Order
                </button>
                <button
                  type="button"
                  onClick={handleLoadSampleOrders}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Load 6 Samples
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Compact selectable order queue */}
              <div
                role="listbox"
                aria-label="Customer orders"
                className="space-y-1.5 max-h-[210px] overflow-y-auto pr-0.5"
              >
                {orderItems.map((order, idx) => {
                  const isSelected = activeOrderItem?.id === order.id;
                  return (
                    <div
                      key={order.id}
                      className={`flex items-center gap-2 p-2 rounded-xl border transition-colors ${
                        isSelected
                          ? 'border-slate-900 bg-slate-50 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => setSelectedOrderId(order.id)}
                        className="flex-1 min-w-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded"
                      >
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="font-mono font-semibold text-slate-900 font-tabular shrink-0">
                            {order.orderNumber || `#${idx + 1}`}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="font-medium text-slate-800 truncate">
                            {order.customerName || 'Walk-in / Unassigned'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {order.productName || 'Untitled item'}
                          {order.allergens.length > 0
                            ? ` · ${order.allergens.length} ${order.allergens.length === 1 ? 'allergen' : 'allergens'}`
                            : ' · No Top-9 allergens'}
                        </p>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDuplicateOrder(order)}
                          aria-label={`Duplicate order ${order.orderNumber || idx + 1}`}
                          title="Duplicate order"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-200/60 transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(order.id)}
                          aria-label={`Remove order ${order.orderNumber || idx + 1}`}
                          title="Remove order"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Editor for selected order */}
              {activeOrderItem ? (
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900">
                      Editing Label {activeOrderIndex + 1} of{' '}
                      {orderItems.length}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono font-tabular">
                      {activeOrderItem.orderNumber || 'Unnumbered'}
                    </span>
                  </div>

                  <LabelItemEditor
                    item={activeOrderItem}
                    idPrefix={`order-${activeOrderItem.id}`}
                    showCustomerPlaceholderHint
                    onChange={(field, value) =>
                      updateOrderField(activeOrderItem.id, field, value)
                    }
                    onToggleAllergen={(allergenId) =>
                      toggleOrderAllergen(activeOrderItem.id, allergenId)
                    }
                    onClearAllergens={() =>
                      clearOrderAllergens(activeOrderItem.id)
                    }
                  />
                </div>
              ) : null}
            </>
          )}
        </section>
      )}

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock
        className="w-3.5 h-3.5 text-amber-700 shrink-0"
        aria-hidden="true"
      />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2
          id="print-guide-heading"
          className="text-sm font-semibold text-slate-900"
        >
          Print &amp; Label Stock Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · Full-sheet matte sticker paper or 65 lb cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; or &ldquo;Shrink to Fit&rdquo; in
          your PDF viewer so label dimensions, safe margins, and dashed cut
          guides stay exact.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Trim Cleanly Along Guides
          </strong>
          Print on full-sheet matte adhesive paper (US Letter or A4) and slice
          along the light dashed lines with a paper trimmer or scissors.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Verify Local Cottage Rules
          </strong>
          Every allergen callout and ingredient line exports as crisp vector
          text. Customize the Cottage Food Disclaimer to match your state&apos;s
          required wording.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle={TOOL_TITLE}
      toolSubtitle={TOOL_SUBTITLE}
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <LabelSheetCanvas
          formState={formState}
          paper={paper}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
