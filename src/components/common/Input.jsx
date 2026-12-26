import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  { label, error, helperText, required = false, optionalLabel, id, className = '', ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="gov-label">
          <span>{label}</span>
          {required ? (
            <span className="ml-1 text-accent" aria-hidden="true">*</span>
          ) : optionalLabel ? (
            <span className="ml-1.5 normal-case tracking-normal text-faint">({optionalLabel})</span>
          ) : null}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`gov-input ${
          error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15' : ''
        } ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error ? (
        <p className="field-error">{error}</p>
      ) : helperText ? (
        <p className="field-hint">{helperText}</p>
      ) : null}
    </div>
  );
});
