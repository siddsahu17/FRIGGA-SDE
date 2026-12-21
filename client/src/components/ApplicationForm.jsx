// The form for adding or editing an application.
import { useForm } from '../hooks/useForm.js';
import { STATUSES } from '../utils/constants.js';
import { toDateInputValue } from '../utils/formatDate.js';
import { validateApplication } from '../utils/validation.js';
import FormField from './FormField.jsx';

// Inputs need text, so missing values become empty strings.
function toFormValues(application) {
  return {
    company: application?.company ?? '',
    role: application?.role ?? '',
    status: application?.status ?? 'applied',
    location: application?.location ?? '',
    jobLink: application?.jobLink ?? '',
    appliedDate: toDateInputValue(application?.appliedDate),
    followUpDate: toDateInputValue(application?.followUpDate),
    notes: application?.notes ?? '',
  };
}

// The API uses null for "empty", which also clears a value that was set before.
function toRequestBody(values) {
  return Object.fromEntries(
    Object.entries(values).map(([field, value]) => [field, value.trim() || null]),
  );
}

/**
 * @param {object} props
 * @param {object | null} [props.application] the application to edit; leave out to add one
 * @param {(body: object) => Promise<void>} props.onSubmit called only with valid input
 * @param {() => void} props.onCancel
 */
export default function ApplicationForm({ application, onSubmit, onCancel }) {
  const { isSubmitting, submitError, handleSubmit, getFieldProps } = useForm({
    initialValues: toFormValues(application),
    validate: validateApplication,
    onSubmit: (values) => onSubmit(toRequestBody(values)),
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <FormField label="Company" {...getFieldProps('company')} />
        <FormField label="Role" {...getFieldProps('role')} />
        <FormField label="Status" as="select" {...getFieldProps('status')}>
          {STATUSES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </FormField>
        <FormField label="Location (optional)" {...getFieldProps('location')} />
        <FormField label="Applied on (optional)" type="date" {...getFieldProps('appliedDate')} />
        <FormField label="Follow up on (optional)" type="date" {...getFieldProps('followUpDate')} />
      </div>
      <FormField
        label="Job link (optional)"
        type="url"
        placeholder="https://"
        {...getFieldProps('jobLink')}
      />
      <FormField label="Notes (optional)" as="textarea" rows={4} {...getFieldProps('notes')} />
      {/* The pop-up covers toasts, so the message has to appear inside it as well. */}
      {submitError && (
        <p className="form-error" role="alert">
          {submitError}
        </p>
      )}
      <div className="modal-buttons">
        <button
          type="button"
          className="button button-secondary"
          disabled={isSubmitting}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}
