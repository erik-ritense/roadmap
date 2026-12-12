interface Props {
  message: string
  onUndo: () => void
  onDismiss: () => void
}

/** Bar at the bottom of the screen offering to undo the last removal */
export function UndoToast({ message, onUndo, onDismiss }: Props) {
  return (
    <div className="undo-toast" role="status">
      <span className="undo-toast-message">{message}</span>
      <button className="undo-toast-undo" onClick={onUndo}>
        Undo
      </button>
      <button
        className="icon-button undo-toast-close"
        onClick={onDismiss}
        aria-label="Dismiss"
        title="Dismiss"
      >
        ×
      </button>
    </div>
  )
}
