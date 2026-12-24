// Adapted from Hairline UI · earnings-chart · MIT License
"use client";

import * as React from "react";
import { ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { AppIcon } from "@/components/ui/icon";
import { NumberRoll } from "./number-roll";
import { TextMorph } from "./text-morph";

export interface EarningsBar {
  key: string;
  label: string;
  value: number;
  title?: string;
}

export interface EarningsPeriod {
  id: string;
  label: string;
  bars: EarningsBar[];
  previous?: number;
  comparison?: string;
}

export interface EarningsChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  title?: string;
  periods: EarningsPeriod[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  format?: Intl.NumberFormatOptions;
  locales?: string | string[];
  highlight?: string;
}

type Column = EarningsBar & {
  left: number;
  width: number;
  height: number;
  index: number;
  leaving?: "start" | "end";
};

const EASE = "cubic-bezier(0.16,1,0.3,1)";
const THROW = "cubic-bezier(0.34,1.36,0.64,1)";
const GLIDE = "cubic-bezier(0.77,0,0.175,1)";
const MORPH = 560;
const PLOT = 176;
const HEADROOM = 30;
const LABELS = 26;
const CURRENCY_INR: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
};

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useReducedMotion = () =>
  React.useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(reducedQuery).matches,
    () => false
  );

function niceMax(value: number) {
  if (value <= 0) return 1000;
  const step = 10 ** Math.floor(Math.log10(value));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    if (m * step >= value) return m * step;
  }
  return 10 * step;
}

function ColumnView({
  col,
  grown,
  delay,
  tone,
  reduced,
  label,
}: {
  col: Column;
  grown: boolean;
  delay: number;
  tone: string;
  reduced: boolean;
  label: boolean;
}) {
  const [born, setBorn] = React.useState(false);
  React.useEffect(() => {
    let inner = 0;
    const outer = requestAnimationFrame(() => (inner = requestAnimationFrame(() => setBorn(true))));
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);
  const up = grown && born && !col.leaving;
  return (
    <div
      aria-hidden="true"
      className="absolute top-0 h-full"
      style={{
        left: `${col.left}%`,
        width: `${col.width}%`,
        opacity: col.leaving ? 0 : 1,
        transition: reduced
          ? "none"
          : `left ${MORPH}ms ${GLIDE}, width ${MORPH}ms ${GLIDE}, opacity ${
              col.leaving ? 240 : 360
            }ms ${EASE}`,
      }}
    >
      <div
        className={`absolute bottom-[26px] left-1/2 w-[min(26px,62%)] -translate-x-1/2 rounded-t-[4px] ${tone}`}
        style={{
          height: up ? Math.max(2, col.height) : 0,
          transition: reduced
            ? "none"
            : `height 640ms ${EASE} ${delay}ms, background-color 300ms ${EASE}`,
        }}
      />
      <span
        className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] leading-[18px] text-[var(--color-muted)]"
        style={{ opacity: label ? 1 : 0, transition: reduced ? "none" : `opacity 300ms ${EASE}` }}
      >
        {col.label}
      </span>
    </div>
  );
}

export function EarningsChart({
  title = "Approved earnings",
  periods,
  value,
  defaultValue,
  onValueChange,
  format = CURRENCY_INR,
  locales = "en-IN",
  highlight,
  className = "",
  ...props
}: EarningsChartProps) {
  const reduced = useReducedMotion();
  const id = React.useId();
  const [own, setOwn] = React.useState(defaultValue ?? periods[periods.length - 1]?.id);
  const periodId = value ?? own;
  const period = periods.find((p) => p.id === periodId) ?? periods[0];
  const bars = period?.bars ?? [];
  const [plotH, setPlotH] = React.useState(PLOT);
  const total = bars.reduce((sum, b) => sum + b.value, 0);
  const max = niceMax(Math.max(0, ...bars.map((b) => b.value)));
  const slot = bars.length ? 100 / bars.length : 100;
  const layout: Column[] = bars.map((b, index) => ({
    ...b,
    index,
    left: index * slot,
    width: slot,
    height: (b.value / max) * (plotH - HEADROOM),
  }));
  const hi = highlight ?? bars[bars.length - 1]?.key;

  const [visible, setVisible] = React.useState(false);
  const [active, setActive] = React.useState<number | null>(null);
  const [keyboard, setKeyboard] = React.useState(false);
  const [leaving, setLeaving] = React.useState<Column[]>([]);
  const [prev, setPrev] = React.useState(() => ({ id: periodId, bars, layout }));
  const [pill, setPill] = React.useState({ left: 0, width: 0, ready: false });
  const rootRef = React.useRef<HTMLDivElement>(null);
  const plotRef = React.useRef<HTMLDivElement>(null);
  const barsRef = React.useRef<HTMLDivElement>(null);
  const chipRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const [width, setWidth] = React.useState(0);

  if (prev.id !== periodId) {
    const keys = new Set(bars.map((b) => b.key));
    const shared = prev.layout.filter((c) => keys.has(c.key)).map((c) => c.index);
    const firstShared = shared.length ? Math.min(...shared) : prev.layout.length;
    setLeaving(
      prev.layout
        .filter((c) => !keys.has(c.key))
        .map((c) => {
          const side = c.index < firstShared ? "start" : "end";
          return { ...c, leaving: side, left: side === "start" ? 0 : 100, width: 0, height: 0 };
        })
    );
    setPrev({ id: periodId, bars, layout });
    setActive(null);
  } else if (prev.bars !== bars) {
    setPrev({ id: periodId, bars, layout });
  }

  React.useEffect(() => {
    if (!leaving.length) return;
    const timer = window.setTimeout(() => setLeaving([]), MORPH);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  React.useLayoutEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const measure = () =>
      setPlotH((h) => {
        const next = el.offsetHeight - LABELS;
        return next > 0 && next !== h ? next : h;
      });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useLayoutEffect(() => {
    const el = barsRef.current;
    if (!el) return;
    const measure = () => setWidth((w) => (w === el.offsetWidth ? w : el.offsetWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const every = width && bars.length ? Math.max(1, Math.ceil(30 / (width / bars.length))) : 1;

  React.useLayoutEffect(() => {
    const el = chipRefs.current[periods.findIndex((p) => p.id === periodId)];
    if (!el) return;
    setPill((p) =>
      p.left === el.offsetLeft && p.width === el.offsetWidth
        ? p
        : { left: el.offsetLeft, width: el.offsetWidth, ready: p.width > 0 }
    );
  }, [periodId, periods]);

  const choose = (next: string) => {
    if (next === periodId) return;
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };

  const pointAt = (clientX: number) => {
    const r = barsRef.current?.getBoundingClientRect();
    if (!r || !bars.length) return null;
    return Math.min(
      bars.length - 1,
      Math.max(0, Math.floor(((clientX - r.left) / r.width) * bars.length))
    );
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!bars.length) return;
    const from =
      active ??
      Math.max(
        0,
        bars.findIndex((b) => b.key === hi)
      );
    const moves: Record<string, number> = {
      ArrowLeft: from - 1,
      ArrowRight: from + 1,
      Home: 0,
      End: bars.length - 1,
    };
    if (e.key === "Escape") return setActive(null);
    if (!(e.key in moves)) return;
    e.preventDefault();
    setKeyboard(true);
    setActive(Math.min(bars.length - 1, Math.max(0, active === null ? from : moves[e.key])));
  };

  const fmt = (n: number) => new Intl.NumberFormat(locales, format).format(n);
  const change = period?.previous ? (total - period.previous) / period.previous : null;
  const [lastChange, setLastChange] = React.useState(change ?? 0);
  if (change !== null && change !== lastChange) setLastChange(change);
  const shownChange = change ?? lastChange;
  const up = shownChange >= 0;
  const comparable = periods.some((p) => p.previous);
  const shown = active !== null ? bars[active] : null;
  const col = active !== null ? layout[active] : null;
  const compact = {
    ...format,
    notation: "compact" as const,
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  };

  return (
    <div
      ref={rootRef}
      className={`w-full rounded-[var(--radius-card)] bg-[var(--color-cotton)] border border-[var(--color-rule)] ${className}`}
      {...props}
    >
      <div className="p-5 sm:p-6 [--gutter:42px] [--plot:176px]">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-muted)]">{title}</p>
          <div
            role="radiogroup"
            aria-label="Period"
            className="relative -my-1 inline-flex shrink-0 rounded-full bg-[var(--color-paper-2)] p-0.5"
          >
            <span
              aria-hidden="true"
              className="absolute inset-y-0.5 left-0 rounded-full bg-[var(--color-cotton)] border border-[var(--color-rule)]"
              style={{
                width: pill.width,
                transform: `translateX(${pill.left}px)`,
                transition:
                  pill.ready && !reduced ? `transform 460ms ${THROW}, width 380ms ${EASE}` : "none",
              }}
            />
            {periods.map((p, i) => {
              const selected = p.id === periodId;
              return (
                <button
                  key={p.id}
                  ref={(el) => {
                    chipRefs.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => choose(p.id)}
                  onKeyDown={(e) => {
                    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                    e.preventDefault();
                    const next =
                      (i + (e.key === "ArrowRight" ? 1 : -1) + periods.length) % periods.length;
                    choose(periods[next].id);
                    chipRefs.current[next]?.focus();
                  }}
                  className={`cursor-pointer relative h-7 rounded-full px-3 text-[12.5px] font-medium tabular-nums transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-[var(--color-focus)] ${
                    selected
                      ? "text-[var(--color-ink)]"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-1 text-[length:var(--text-2xl)] font-display font-medium leading-tight tracking-[-0.03em] text-[var(--color-ink)]">
          <NumberRoll value={visible ? total : 0} format={format} locales={locales} duration={900} />
        </p>
        {(comparable || period?.comparison) && (
          <p className="mt-1 flex items-center text-[length:var(--text-xs)] text-[var(--color-muted)]">
            <span
              className="grid"
              style={{
                gridTemplateColumns: change !== null ? "1fr" : "0fr",
                opacity: change !== null ? 1 : 0,
                transition: reduced
                  ? "none"
                  : `grid-template-columns 420ms ${EASE}, opacity 240ms ${EASE}`,
              }}
            >
              <span className="min-w-0 pr-2 [clip-path:inset(-4px_-2px)]">
                <span
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-px font-medium tabular-nums ${
                    up
                      ? "bg-[var(--color-accent-soft)] text-[var(--color-success)]"
                      : "bg-[var(--color-error)]/10 text-[var(--color-error)]"
                  }`}
                >
                  <span
                    className="inline-flex"
                    style={{
                      transform: up ? "none" : "rotate(180deg)",
                      transition: reduced ? "none" : `transform 420ms ${THROW}`,
                    }}
                  >
                    <AppIcon icon={ArrowUp01Icon} size={14} />
                  </span>
                  <NumberRoll
                    value={visible ? Math.abs(shownChange) : 0}
                    format={{ style: "percent", maximumFractionDigits: 1 }}
                    duration={800}
                  />
                </span>
              </span>
            </span>
            <span className="whitespace-nowrap">
              <TextMorph>{period?.comparison ?? " "}</TextMorph>
            </span>
          </p>
        )}

        <div
          ref={plotRef}
          role="group"
          tabIndex={0}
          aria-label={`${title}, ${period?.label ?? ""}. Use arrow keys to read each month.`}
          onKeyDown={onKeyDown}
          onBlur={() => keyboard && (setActive(null), setKeyboard(false))}
          onPointerMove={(e) => {
            setKeyboard(false);
            setActive(pointAt(e.clientX));
          }}
          onPointerDown={(e) => setActive(pointAt(e.clientX))}
          onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
          className="relative mt-5 touch-pan-y select-none rounded-lg focus-visible:outline-2 focus-visible:outline-[var(--color-focus)]"
          style={{ height: `calc(var(--plot) + ${LABELS}px)` }}
        >
          {[1, 0.5, 0].map((f) => (
            <div
              key={f}
              aria-hidden="true"
              className="absolute right-0"
              style={{ left: 0, top: HEADROOM + (1 - f) * (plotH - HEADROOM) }}
            >
              <span
                className="absolute left-0 top-0 -translate-y-1/2 text-[11px] tabular-nums leading-none text-[var(--color-muted)]"
                style={{ width: "calc(var(--gutter) - 8px)", textAlign: "right" }}
              >
                <NumberRoll
                  value={visible ? max * f : 0}
                  format={compact}
                  locales={locales}
                  duration={700}
                />
              </span>
              <div
                className="border-t border-[var(--color-rule)]"
                style={{ marginLeft: "var(--gutter)" }}
              />
            </div>
          ))}

          <div ref={barsRef} className="absolute inset-y-0 right-0" style={{ left: "var(--gutter)" }}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute rounded-[10px] bg-[var(--color-paper-2)]/60 border border-[var(--color-rule)]"
              style={{
                top: 2,
                height: plotH - 2,
                left: col ? `calc(${col.left}% + 2px)` : 0,
                width: col ? `calc(${col.width}% - 4px)` : 0,
                opacity: col ? 1 : 0,
                transition: reduced
                  ? "none"
                  : `left 380ms ${THROW}, width 380ms ${EASE}, opacity 200ms ${EASE}`,
              }}
            />

            {[...layout, ...leaving.filter((l) => !bars.some((b) => b.key === l.key))].map((c) => (
              <ColumnView
                key={c.key}
                col={c}
                grown={visible}
                delay={c.leaving ? 0 : Math.min(c.index, 12) * 28}
                label={!c.leaving && (bars.length - 1 - c.index) % every === 0}
                reduced={reduced}
                tone={
                  c.key === hi
                    ? "bg-[var(--color-accent)]"
                    : active !== null && bars[active]?.key === c.key
                      ? "bg-[var(--color-ink)]"
                      : active !== null
                        ? "bg-[var(--color-ink)]/25"
                        : "bg-[var(--color-ink)]/40"
                }
              />
            ))}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[5px] flex h-[24px] -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--color-cotton)] border border-[var(--color-rule)] px-3 text-[12px]"
              style={{
                left: col ? `clamp(56px, ${col.left + col.width / 2}%, calc(100% - 56px))` : "50%",
                opacity: shown ? 1 : 0,
                scale: shown ? "1" : "0.94",
                transition: reduced
                  ? "none"
                  : `left 380ms ${THROW}, opacity 200ms ${EASE}, scale 260ms ${EASE}`,
              }}
            >
              <span className="text-[var(--color-muted)]">
                <TextMorph>{shown ? (shown.title ?? shown.label) : " "}</TextMorph>
              </span>
              <span className="font-medium tabular-nums text-[var(--color-ink)]">
                <NumberRoll
                  value={shown?.value ?? 0}
                  format={format}
                  locales={locales}
                  duration={600}
                />
              </span>
            </div>
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {keyboard && shown ? `${shown.title ?? shown.label}: ${fmt(shown.value)}` : ""}
        </p>
        <table className="sr-only">
          <caption>
            {title}, {period?.label}: {fmt(total)}
          </caption>
          <tbody>
            {bars.map((b) => (
              <tr key={b.key} id={`${id}-${b.key}`}>
                <th scope="row">{b.title ?? b.label}</th>
                <td>{fmt(b.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
