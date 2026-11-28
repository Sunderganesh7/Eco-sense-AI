import { type InputHTMLAttributes } from 'react';

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
  unit?: string;
}

export function InputField({
  label,
  helperText,
  error,
  unit,
  id,
  className = '',
  ...props
}: InputFieldProps) {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-sm font-medium text-[#124734]"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          className={`w-full rounded-lg border bg-[#F8FCF9] text-[#124734] placeholder-[#7C9084] px-3 py-2 text-sm transition-colors focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#087A45] ${error
            ? 'border-red-400 focus:border-red-500'
            : 'border-[#CFE2D7] focus:border-[#087A45]'
            }`}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          {...props}
        />
        {unit && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#52645A]">
            {unit}
          </span>
        )}
      </div>
      {error && (
        <p id={`${inputId}-error`} className="mt-1 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${inputId}-helper`} className="mt-1 text-xs text-[#52645A]">
          {helperText}
        </p>
      )}
    </div>
  );
}
