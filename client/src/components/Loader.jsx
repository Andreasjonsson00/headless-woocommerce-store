import "./Loader.css";

function Loader({ label = "Loading" }) {
  return (
    <div className="loader" role="status" aria-label={label}>
      <span className="loader-spinner" aria-hidden="true" />
      <span>{label}…</span>
    </div>
  );
}

export default Loader;
