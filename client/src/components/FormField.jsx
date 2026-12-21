// A labelled input, select or textarea with its error message.
import { useId } from 'react';

/**
 * @param {object} props
 * @param {string} props.label
 * @param {string} [props.error] message shown under the field
 * @param {'input' | 'select' | 'textarea'} [props.as]
 * Any other props are passed on to the field itself.
 */
export default function FormField({ label, error, as = 'input', ...fieldProps }) {
  const Field = as;
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <Field
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...fieldProps}
      />
      {error && (
        <p id={errorId} className="form-error">
          {error}
        </p>
      )}
    </div>
  );
}
