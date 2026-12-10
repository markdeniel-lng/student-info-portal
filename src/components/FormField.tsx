import type { ChangeEvent } from 'react';

interface BaseProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
}

interface InputProps extends BaseProps {
  as?: 'input';
  type?: 'text' | 'email' | 'password' | 'tel' | 'date' | 'search';
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
}
interface SelectProps extends BaseProps {
  as: 'select';
  options: { value: string; label: string }[];
}
interface TextareaProps extends BaseProps {
  as: 'textarea';
  rows?: number;
  placeholder?: string;
  maxLength?: number;
}

type FormFieldProps = InputProps | SelectProps | TextareaProps;

/**
 * Controlled form field (input, select or textarea) with an accessible label,
 * hint text and inline validation error.
 */
export default function FormField(props: FormFieldProps) {
  const { id, label, value, onChange, onBlur, error, hint, required, disabled } = props;
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
  const common = {
    id,
    name: id,
    value,
    disabled,
    required,
    onBlur,
    'aria-invalid': Boolean(error) || undefined,
    'aria-describedby': describedBy,
    className: `field__control ${error ? 'field__control--error' : ''}`,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };

  let control;
  if (props.as === 'select') {
    control = (
      <select {...common}>
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else if (props.as === 'textarea') {
    control = <textarea {...common} rows={props.rows ?? 4} placeholder={props.placeholder} maxLength={props.maxLength} />;
  } else {
    control = (
      <input
        {...common}
        type={props.type ?? 'text'}
        placeholder={props.placeholder}
        autoComplete={props.autoComplete}
        maxLength={props.maxLength}
      />
    );
  }

  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
        {required && <span className="field__req" aria-hidden="true"> *</span>}
      </label>
      {control}
      {hint && !error && (
        <small id={`${id}-hint`} className="field__hint">
          {hint}
        </small>
      )}
      {error && (
        <small id={`${id}-error`} className="field__error" role="alert">
          {error}
        </small>
      )}
    </div>
  );
}
