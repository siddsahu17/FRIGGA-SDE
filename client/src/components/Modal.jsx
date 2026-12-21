// A pop-up built on the browser's own <dialog>, which keeps keyboard focus inside it,
// closes on Escape and blocks the page behind it.
import { useEffect, useId, useRef, useState } from 'react';

/**
 * Open for as long as it is rendered.
 * @param {object} props
 * @param {string} props.title
 * @param {() => void} props.onClose called when the user presses Escape
 * @param {import('react').ReactNode} props.children
 */
export default function Modal({ title, onClose, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [opener] = useState(() => document.activeElement);

  useEffect(() => {
    // Only showModal() gives the focus and Escape behaviour; the `open` attribute does not.
    if (!dialogRef.current.open) dialogRef.current.showModal();
    // Put the focus back where it was, so keyboard users do not lose their place.
    return () => opener.focus();
  }, [opener]);

  return (
    <dialog ref={dialogRef} className="modal" aria-labelledby={titleId} onClose={onClose}>
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  );
}
