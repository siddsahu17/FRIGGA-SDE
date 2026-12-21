// Asks the user to confirm something that cannot be undone.
import { useState } from 'react';
import Modal from './Modal.jsx';

/**
 * @param {object} props
 * @param {string} props.title
 * @param {string} props.message
 * @param {string} props.confirmLabel
 * @param {() => Promise<void>} props.onConfirm
 * @param {() => void} props.onCancel
 */
export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }) {
  const [isWorking, setIsWorking] = useState(false);

  async function handleConfirm() {
    setIsWorking(true);
    await onConfirm();
    setIsWorking(false);
  }

  return (
    <Modal title={title} onClose={onCancel}>
      <p>{message}</p>
      <div className="modal-buttons">
        <button type="button" className="button button-secondary" onClick={onCancel}>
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
