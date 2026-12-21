// Shared form behaviour: values, inline errors, and blocking double submits.
import { useState } from 'react';
import toast from 'react-hot-toast';

/**
 * Finds date fields that are only partly filled in. The browser reports those as empty,
 * so without this check they would be saved as "no date".
 */
function findIncompleteDates(form) {
  const incomplete = [...form.elements].filter((field) => field.validity?.badInput);
  return Object.fromEntries(incomplete.map(({ name }) => [name, 'Enter a complete, valid date']));
}

/**
 * Manages a form.
 * @param {object} options
 * @param {Record<string, string>} options.initialValues
 * @param {(values: object) => Record<string, string>} options.validate returns a message per
 *   invalid field, or an empty object when everything is valid
 * @param {(values: object) => Promise<void>} options.onSubmit called only with valid values
 */
export function useForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;

    const newErrors = { ...validate(values), ...findIncompleteDates(form) };
    setErrors(newErrors);
    setSubmitError(null);

    const firstInvalidField = [...form.elements].find((field) => newErrors[field.name]);
    if (firstInvalidField) {
      firstInvalidField.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      toast.error(error.message);
      setSubmitError(error.message);
      // Show the API's field messages next to the matching inputs.
      const details = error.details ?? [];
      setErrors(Object.fromEntries(details.map(({ field, message }) => [field, message])));
    } finally {
      setIsSubmitting(false);
    }
  }

  /** Props that connect one FormField to this form. */
  const getFieldProps = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: handleChange,
  });

  return { isSubmitting, submitError, handleSubmit, getFieldProps };
}
