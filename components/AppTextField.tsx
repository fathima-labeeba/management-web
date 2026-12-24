import { useId, type ChangeEventHandler } from "react";

interface AppTextFieldProps {
  label: string;
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  type?: "text" | "password" | "email";
  autoComplete?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  error?: string;
  id?: string;
  name?: string;
  className?: string;
}

export function AppTextField({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  required = false,
  disabled = false,
  placeholder,
  error,
  id,
  name,
  className = "",
}: AppTextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className={`flex flex-col gap-2 ${className}`.trim()}>
      <label
        htmlFor={inputId}
        className="text-caption font-medium text-text-muted"
      >
        {label}
      </label>
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required={required}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="h-control w-full rounded-input border border-border bg-input-bg px-3 text-body text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      />
      {error ? (
        <p id={errorId} className="text-caption text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
