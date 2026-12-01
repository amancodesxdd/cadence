export default function Toasts({ toasts }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type === "error" ? "error" : ""}`}>
          {toast.message}
        </div>
      ))}
    </div>
  );
}
