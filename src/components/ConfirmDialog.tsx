import { ModalPortal } from './ModalPortal'

interface ConfirmDialogProps {
  title: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Yes, delete',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <ModalPortal>
    <div className="modal-backdrop" role="presentation" onClick={onCancel}>
      <div
        className="modal confirm-dialog"
        role="alertdialog"
        aria-labelledby="confirm-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-title" className="modal__title">
          {title}
        </h2>
        <p>{message}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Nope, keep it
          </button>
          <button type="button" className="btn btn--primary" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
    </ModalPortal>
  )
}