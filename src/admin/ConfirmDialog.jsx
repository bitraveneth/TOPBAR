/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { useEffect, useRef } from 'react'

export default function ConfirmDialog({
  title,
  message,
  image,
  confirmLabel = 'Delete',
  busyLabel = 'Deleting…',
  tone = 'danger',
  busy = false,
  onCancel,
  onConfirm,
}) {
  const cancelRef = useRef(null)

  useEffect(() => {
    cancelRef.current?.focus()
    function onKey(event) {
      if (event.key === 'Escape' && !busy) onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy, onCancel])

  return (
    <div className="admin-dialog-root">
      <button type="button" className="admin-dialog-backdrop" aria-label="Cancel" disabled={busy} onClick={onCancel} />
      <div className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="admin-dialog-title">
        {image ? <img className="admin-dialog__image" src={image} alt="" /> : null}
        <h2 id="admin-dialog-title">{title}</h2>
        <p>{message}</p>
        <div className="admin-dialog__actions">
          <button ref={cancelRef} type="button" className="admin-btn admin-btn--ghost" disabled={busy} onClick={onCancel}>Cancel</button>
          <button type="button" className={`admin-btn${tone === 'danger' ? ' admin-btn--danger' : ''}`} disabled={busy} onClick={onConfirm}>
            {busy ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
