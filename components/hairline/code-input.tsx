// Adapted from Hairline UI · code-input · MIT License
"use client";

import * as React from "react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { AppIcon } from "@/components/ui/icon";
import { NumberRoll } from "./number-roll";
import { StatusButton, type ActionStatus } from "./status-button";
import { TextMorph } from "./text-morph";

export interface CodeInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onComplete?: (code: string) => Promise<boolean | void> | boolean | void;
  onResend?: () => Promise<unknown> | void;
  resendAfter?: number;
  label?: string;
  groups?: number[];
  alphanumeric?: boolean;
  autoFocus?: boolean;
}

type Phase = "idle" | "checking" | "wrong" | "right";

const EASE = "cubic-bezier(0.16,1,0.3,1)";
const SHEEN =
  "[mask-image:linear-gradient(90deg,rgb(0_0_0/0.4)_35%,#000_50%,rgb(0_0_0/0.4)_65%)] [mask-size:200%_100%] animate-[ui-sheen_1.4s_linear_infinite] motion-reduce:animate-none motion-reduce:[mask-image:none]";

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

function Glyph({ char, delay, reduced }: { char: string | undefined; delay: number; reduced: boolean }) {
  const [shown, setShown] = React.useState(char);
  const [leaving, setLeaving] = React.useState(false);
  const ref = React.useRef<HTMLSpanElement>(null);
  const risen = React.useRef(char);

  if (char !== undefined && (char !== shown || leaving)) {
    setShown(char);
    setLeaving(false);
  } else if (char === undefined && shown !== undefined && (!leaving || reduced)) {
    if (reduced) {
      setShown(undefined);
      setLeaving(false);
    } else setLeaving(true);
  }

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    if (leaving) {
      const a = el.animate(
        [
          { opacity: 1, transform: "none", filter: "blur(0px)" },
          { opacity: 0, transform: "translateY(-35%)", filter: "blur(4px)" },
        ],
        { duration: 200, delay, easing: EASE, fill: "forwards" }
      );
      a.onfinish = () => setShown(undefined);
      return () => a.cancel();
    }
    if (shown === undefined) {
      risen.current = undefined;
      return;
    }
    if (risen.current === shown) return;
    risen.current = shown;
    const a = el.animate(
      [
        { opacity: 0, transform: "translateY(45%)", filter: "blur(4px)" },
        { opacity: 1, transform: "none", filter: "blur(0px)" },
      ],
      { duration: 300, delay, easing: EASE, fill: "backwards" }
    );
    return () => a.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, leaving]);

  if (shown === undefined) return null;
  return (
    <span ref={ref} className="inline-block">
      {shown}
    </span>
  );
}

export function CodeInput({
  length = 6,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  onResend,
  resendAfter = 45,
  label = `Enter the ${length}-digit code`,
  groups = [3, 3],
  alphanumeric = false,
  autoFocus,
  className = "",
  ...props
}: CodeInputProps) {
  const reduced = useReducedMotion();
  const id = React.useId();
  const [own, setOwn] = React.useState(defaultValue.slice(0, length));
  const code = (value ?? own).slice(0, length);
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [focused, setFocused] = React.useState(false);
  const [arrival, setArrival] = React.useState({ length: code.length, from: code.length });
  const [clearing, setClearing] = React.useState(false);
  const [left, setLeft] = React.useState<number | null>(onResend ? resendAfter : null);
  const [resend, setResend] = React.useState<ActionStatus>("idle");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const rowRef = React.useRef<HTMLDivElement>(null);

  if (arrival.length !== code.length) setArrival({ length: code.length, from: arrival.length });
  const arrivedFrom = arrival.from;

  const setCode = (next: string) => {
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };

  const startClock = React.useCallback(() => setLeft(resendAfter), [resendAfter]);
  React.useEffect(() => {
    if (left === null || left <= 0) return;
    const timer = window.setTimeout(() => setLeft((s) => (s === null ? s : s - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);

  const check = async (full: string) => {
    if (!onComplete) return;
    setPhase("checking");
    let ok = true;
    try {
      ok = (await onComplete(full)) !== false;
    } catch {
      ok = false;
    }
    if (ok) {
      setPhase("right");
      inputRef.current?.blur();
      return;
    }
    setPhase("wrong");
    if (!reduced) {
      rowRef.current?.animate(
        [
          { transform: "none" },
          { transform: "translateX(-5px)" },
          { transform: "translateX(5px)" },
          { transform: "translateX(-3px)" },
          { transform: "none" },
        ],
        { duration: 380, easing: "ease-out" }
      );
    }
    window.setTimeout(() => {
      setClearing(true);
      setCode("");
      inputRef.current?.focus();
      window.setTimeout(() => setClearing(false), 400);
    }, reduced ? 0 : 650);
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (phase === "checking" || phase === "right") return;
    const raw = e.target.value;
    const clean = (
      alphanumeric ? raw.replace(/[^a-z0-9]/gi, "").toUpperCase() : raw.replace(/\D/g, "")
    ).slice(0, length);
    if (phase === "wrong") setPhase("idle");
    setCode(clean);
  };

  const lastLength = React.useRef(code.length);
  React.useEffect(() => {
    if (
      code.length === length &&
      lastLength.current < length &&
      (phase === "idle" || phase === "wrong")
    ) {
      void check(code);
    }
    lastLength.current = code.length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const doResend = async () => {
    if (!onResend || resend === "pending") return;
    setResend("pending");
    try {
      await onResend();
      setResend("success");
      window.setTimeout(() => {
        setResend("idle");
        startClock();
      }, reduced ? 0 : 1100);
    } catch {
      setResend("error");
    }
  };

  const breaks = new Set<number>();
  if (groups) groups.reduce((at, size) => (breaks.add(at + size), at + size), 0);
  const right = phase === "right";
  const wrong = phase === "wrong";
  const active = focused && phase !== "checking" && !right ? Math.min(code.length, length - 1) : -1;
  const labelText = right
    ? "Verified"
    : wrong
      ? "That code did not work"
      : phase === "checking"
        ? "Checking code"
        : label;

  return (
    <div className={`w-full ${className}`} {...props}>
      <label
        htmlFor={id}
        className={`block text-[length:var(--text-sm)] font-medium transition-colors duration-300 ${
          wrong ? "text-[var(--color-error)]" : "text-[var(--color-ink)]"
        }`}
      >
        <TextMorph>{labelText}</TextMorph>
      </label>

      <div className="relative mt-2 w-fit">
        <input
          ref={inputRef}
          id={id}
          value={code}
          onChange={onChange}
          onFocus={(e) => {
            setFocused(true);
            const end = e.currentTarget.value.length;
            e.currentTarget.setSelectionRange(end, end);
          }}
          onBlur={() => setFocused(false)}
          onSelect={(e) => {
            const el = e.currentTarget;
            if (el.selectionStart !== el.value.length) {
              el.setSelectionRange(el.value.length, el.value.length);
            }
          }}
          readOnly={phase === "checking" || right}
          autoFocus={autoFocus}
          autoComplete="one-time-code"
          inputMode={alphanumeric ? "text" : "numeric"}
          pattern={alphanumeric ? "[A-Za-z0-9]*" : "[0-9]*"}
          maxLength={length}
          spellCheck={false}
          aria-invalid={wrong || undefined}
          className="absolute inset-0 z-10 h-full w-full cursor-text bg-transparent text-[16px] text-transparent caret-transparent opacity-0 outline-none [&::selection]:bg-transparent"
        />

        <div
          ref={rowRef}
          aria-hidden="true"
          className={`relative flex items-center gap-2 rounded-[10px] transition-[box-shadow,background-color] duration-500 ${
            phase === "checking" ? SHEEN : ""
          }`}
          style={{
            boxShadow: right
              ? "0 0 0 1px color-mix(in oklab, var(--color-success) 60%, transparent)"
              : "0 0 0 1px transparent",
            background: right
              ? "color-mix(in oklab, var(--color-success) 6%, var(--color-cotton))"
              : "transparent",
            transitionTimingFunction: EASE,
          }}
        >
          {Array.from({ length }, (_, i) => {
            const char = code[i];
            const isActive = i === active;
            const cascade =
              !clearing && code.length - arrivedFrom > 1 && i >= arrivedFrom
                ? (i - arrivedFrom) * 45
                : 0;
            const exitDelay = clearing ? (length - 1 - i) * 30 : 0;
            return (
              <React.Fragment key={i}>
                {breaks.has(i) && i > 0 && (
                  <span
                    className="mx-0.5 block h-px w-2 bg-[var(--color-rule-2)] transition-opacity duration-300"
                    style={{ opacity: right ? 0 : 1 }}
                  />
                )}
                <span
                  className="relative flex h-12 w-10 sm:w-11 shrink-0 items-center justify-center text-[19px] font-medium tabular-nums text-[var(--color-ink)] transition-[box-shadow,background-color] duration-300"
                  style={{
                    borderRadius: 8,
                    boxShadow: right
                      ? "inset 0 0 0 1px transparent"
                      : wrong
                        ? "inset 0 0 0 1px var(--color-error)"
                        : isActive
                          ? "inset 0 0 0 1.5px var(--color-focus)"
                          : "inset 0 0 0 1px var(--color-rule-2)",
                    background: right ? "transparent" : "var(--color-cotton)",
                  }}
                >
                  <Glyph
                    char={char}
                    delay={char !== undefined ? cascade : exitDelay}
                    reduced={reduced}
                  />
                  {isActive && char === undefined && (
                    <span className="absolute h-5 w-px bg-[var(--color-ink)] animate-[ui-blink_1s_steps(1)_infinite] motion-reduce:animate-none" />
                  )}
                </span>
              </React.Fragment>
            );
          })}

          <span
            className="grid transition-[grid-template-columns,opacity] duration-500"
            style={{
              gridTemplateColumns: right ? "1fr" : "0fr",
              opacity: right ? 1 : 0,
              transitionTimingFunction: EASE,
            }}
          >
            <span className="flex min-w-0 items-center overflow-hidden">
              <span className="ml-1 mr-3 text-[var(--color-success)]">
                <AppIcon icon={Tick02Icon} size={16} />
              </span>
            </span>
          </span>
        </div>
      </div>

      {onResend && !right && (
        <div className="mt-3 flex h-8 items-center gap-1.5 text-[length:var(--text-xs)] text-[var(--color-muted)]">
          <span>Did not receive it?</span>
          <span className="grid items-center">
            <span className="sr-only">
              {left && left > 0 ? "You can resend the code shortly." : ""}
            </span>
            <span
              className="col-start-1 row-start-1 flex items-baseline whitespace-nowrap tabular-nums"
              aria-hidden="true"
              style={{
                opacity: left && left > 0 ? 1 : 0,
                filter: left && left > 0 ? "none" : "blur(3px)",
                transition: reduced ? "none" : `opacity 260ms ${EASE}, filter 260ms ${EASE}`,
              }}
            >
              Resend in 0:
              <NumberRoll
                value={left ?? resendAfter}
                format={{ minimumIntegerDigits: 2 }}
                direction="down"
                duration={700}
              />
            </span>
            <span
              className="col-start-1 row-start-1"
              inert={!!(left && left > 0)}
              style={{
                opacity: left && left > 0 ? 0 : 1,
                filter: left && left > 0 ? "blur(3px)" : "none",
                transition: reduced ? "none" : `opacity 260ms ${EASE}, filter 260ms ${EASE}`,
              }}
            >
              <StatusButton
                variant="ghost"
                size="sm"
                status={resend}
                labels={{
                  idle: "Resend code",
                  pending: "Sending",
                  success: "Sent",
                  error: "Try again",
                }}
                onClick={doResend}
                className="-ml-2"
              />
            </span>
          </span>
        </div>
      )}

      <p role="status" aria-live="polite" className="sr-only">
        {right
          ? "Code verified"
          : wrong
            ? "That code did not work. Enter it again."
            : phase === "checking"
              ? "Checking code"
              : ""}
      </p>
    </div>
  );
}
