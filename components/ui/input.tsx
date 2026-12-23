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
    const heightClass = density === "marketing" ? "h-12" : "h-10";

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label ? (
          <label htmlFor={inputId} className="text-[var(--text-sm)] font-medium text-ink">
            {label}
            {props.required ? <span className="text-accent-2 ml-1">*</span> : null}
          </label>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={`w-full ${heightClass} px-3.5 rounded-[var(--radius-input)] bg-cotton text-ink text-[var(--text-md)] md:text-[var(--text-sm)] border ${
            error ? "border-error" : "border-rule-2 focus:border-ink"
          } placeholder:text-muted focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2 disabled:opacity-55 disabled:cursor-not-allowed ${className}`}
          {...props}
        />
        <div className="min-h-[1.25rem] text-[var(--text-xs)]">
          {error ? (
            <span className="text-error" role="alert">
              {error}
            </span>
          ) : hint ? (
            <span className="text-muted">{hint}</span>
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
    const inputId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label ? (
          <label htmlFor={inputId} className="text-[var(--text-sm)] font-medium text-ink">
            {label}
            {props.required ? <span className="text-accent-2 ml-1">*</span> : null}
          </label>
        ) : null}
        <textarea
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={`w-full min-h-[104px] p-3.5 rounded-[var(--radius-input)] bg-cotton text-ink text-[var(--text-md)] md:text-[var(--text-sm)] border ${
            error ? "border-error" : "border-rule-2 focus:border-ink"
          } placeholder:text-muted focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2 disabled:opacity-55 disabled:cursor-not-allowed ${className}`}
          {...props}
        />
        <div className="min-h-[1.25rem] text-[var(--text-xs)]">
          {error ? (
            <span className="text-error" role="alert">
              {error}
            </span>
          ) : hint ? (
            <span className="text-muted">{hint}</span>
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
    const inputId = id ?? generatedId;
    const heightClass = density === "marketing" ? "h-12" : "h-10";

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label ? (
          <label htmlFor={inputId} className="text-[var(--text-sm)] font-medium text-ink">
            {label}
            {props.required ? <span className="text-accent-2 ml-1">*</span> : null}
          </label>
        ) : null}
        <select
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          className={`w-full ${heightClass} px-3 rounded-[var(--radius-input)] bg-cotton text-ink text-[var(--text-md)] md:text-[var(--text-sm)] border ${
            error ? "border-error" : "border-rule-2 focus:border-ink"
          } focus-visible:outline-2 focus-visible:outline-focus focus-visible:-outline-offset-2 disabled:opacity-55 disabled:cursor-not-allowed ${className}`}
          {...props}
        >
          {children}
        </select>
        <div className="min-h-[1.25rem] text-[var(--text-xs)]">
          {error ? (
            <span className="text-error" role="alert">
              {error}
            </span>
          ) : hint ? (
            <span className="text-muted">{hint}</span>
          ) : null}
        </div>
      </div>
    );
  }
);
Select.displayName = "Select";
