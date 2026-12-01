export default function Logo({ onClick, as = "button", className = "" }) {
  const content = (
    <>
      <span className="logo-mark" aria-hidden="true" />
      <span>
        cadence<span className="dot">.</span>
      </span>
    </>
  );

  if (as === "div") {
    return <div className={`logo ${className}`}>{content}</div>;
  }

  return (
    <button
      type="button"
      className={`logo ${className}`}
      onClick={onClick}
      aria-label="Cadence home"
    >
      {content}
    </button>
  );
}
