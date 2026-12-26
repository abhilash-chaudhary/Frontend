import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export const Select = forwardRef(function Select(
  { label, error, required = false, optionalLabel, options = [], placeholder, id, className = '', ...props },
  ref
) {
  const selectId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={selectId} className="gov-label">
          <span>{label}</span>
          {required ? (
            <span className="ml-1 text-accent" aria-hidden="true">*</span>
          ) : optionalLabel ? (
            <span className="ml-1.5 normal-case tracking-normal text-faint">({optionalLabel})</span>
          ) : null}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          className={`gov-input appearance-none pr-9 ${
            error ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15' : ''
          } ${className}`}
          aria-invalid={Boolean(error)}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) =>
            typeof opt === 'string' ? (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ) : (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            )
          )}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint"
          aria-hidden="true"
        />
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
});
