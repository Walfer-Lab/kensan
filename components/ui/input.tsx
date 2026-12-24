"use client";

import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  density?: "marketing" | "app";
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, density = "app", id, className = "", ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const helpId = `${inputId}-help`;
    const heightClass = density === "marketing" ? "h-12" : "h-10";

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label ? (
          <label
            htmlFor={inputId}
            className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]"
          >
            {label}
          </label>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? helpId : undefined}
          className={`${heightClass} w-full px-3.5 rounded-[var(--radius-input)] bg-[var(--color-cotton)] border ${
            error ? "border-[var(--color-error)]" : "border-[var(--color-rule-2)]"
          } text-[16px] sm:text-[length:var(--text-sm)] text-[var(--color-ink)] placeholder:text-[var(--color-muted)] outline-2 outline-transparent outline-offset-[-3px] focus-visible:outline-[var(--color-focus)] disabled:opacity-55 disabled:cursor-not-allowed transition-colors duration-[var(--dur-micro)] ${className}`}
          {...props}
        />
        <div id={helpId} className="min-h-[1lh] text-[length:var(--text-xs)]">
          {error ? (
            <span className="text-[var(--color-error)]" role="alert">
              {error}
            </span>
          ) : hint ? (
            <span className="text-[var(--color-muted)]">{hint}</span>
          ) : null}
        </div>
      </div>
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, id, className = "", ...props }, ref) => {
    const generatedId = React.useId();
    const areaId = id ?? generatedId;
    const helpId = `${areaId}-help`;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label ? (
          <label
            htmlFor={areaId}
            className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]"
          >
            {label}
          </label>
        ) : null}
        <textarea
          ref={ref}
          id={areaId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? helpId : undefined}
          className={`min-h-28 w-full p-3.5 rounded-[var(--radius-input)] bg-[var(--color-cotton)] border ${
            error ? "border-[var(--color-error)]" : "border-[var(--color-rule-2)]"
          } text-[16px] sm:text-[length:var(--text-sm)] text-[var(--color-ink)] placeholder:text-[var(--color-muted)] resize-y outline-2 outline-transparent outline-offset-[-3px] focus-visible:outline-[var(--color-focus)] disabled:opacity-55 disabled:cursor-not-allowed transition-colors duration-[var(--dur-micro)] ${className}`}
          {...props}
        />
        <div id={helpId} className="min-h-[1lh] text-[length:var(--text-xs)]">
          {error ? (
            <span className="text-[var(--color-error)]" role="alert">
              {error}
            </span>
          ) : hint ? (
            <span className="text-[var(--color-muted)]">{hint}</span>
          ) : null}
        </div>
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  density?: "marketing" | "app";
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, hint, density = "app", id, className = "", children, ...props }, ref) => {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;
    const helpId = `${selectId}-help`;
    const heightClass = density === "marketing" ? "h-12" : "h-10";

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label ? (
          <label
            htmlFor={selectId}
            className="text-[length:var(--text-sm)] font-medium text-[var(--color-ink)]"
          >
            {label}
          </label>
        ) : null}
        <select
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? helpId : undefined}
          className={`${heightClass} w-full px-3.5 rounded-[var(--radius-input)] bg-[var(--color-cotton)] border ${
            error ? "border-[var(--color-error)]" : "border-[var(--color-rule-2)]"
          } text-[16px] sm:text-[length:var(--text-sm)] text-[var(--color-ink)] outline-2 outline-transparent outline-offset-[-3px] focus-visible:outline-[var(--color-focus)] disabled:opacity-55 disabled:cursor-not-allowed transition-colors duration-[var(--dur-micro)] ${className}`}
          {...props}
        >
          {children}
        </select>
        <div id={helpId} className="min-h-[1lh] text-[length:var(--text-xs)]">
          {error ? (
            <span className="text-[var(--color-error)]" role="alert">
              {error}
            </span>
          ) : hint ? (
            <span className="text-[var(--color-muted)]">{hint}</span>
          ) : null}
        </div>
      </div>
    );
  }
);
Select.displayName = "Select";
