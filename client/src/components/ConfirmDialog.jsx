// Asks the user to confirm something that cannot be undone.
import { useState } from 'react';
import Modal from './Modal.jsx';

/**
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.message
 * @param {string} props.confirmLabel
 * @param {() => Promise<void>} props.onConfirm if it fails, the error is shown here
 * @param {() => void} props.onCancel
 */
export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }) {
  const [isWorking, setIsWorking] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  async function handleConfirm() {
    setIsWorking(true);
    setErrorMessage(null);
    try {
      await onConfirm();
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <Modal title={title} onClose={onCancel}>
      <p>{message}</p>
      {errorMessage && (
        <p className="form-error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="modal-buttons">
        <button
          type="button"
          className="button button-secondary"
          disabled={isWorking}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className="button button-danger"
          disabled={isWorking}
          onClick={handleConfirm}
        >
          {isWorking ? 'Please wait…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
