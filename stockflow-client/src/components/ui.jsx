import { FiX } from "react-icons/fi";

export function Button({ variant = "primary", className = "", ...props }) {
  const style = variant === "primary" ? "bg-primary text-white border-primary" : "bg-white border-line";
  return <button className={`rounded-lg border px-4 py-2 font-medium disabled:opacity-50 ${style} ${className}`} {...props} />;
}

export function Input({ label, ...props }) {
  return (
    <label className="block space-y-1">
      <span>{label}</span>
      <input className="w-full rounded-lg border border-line bg-white px-3 py-2" {...props} />
    </label>
  );
}

export const Card = ({ className = "", children }) => (
  <div className={`rounded-xl border border-line bg-white shadow-sm ${className}`}>{children}</div>
);

export const Loader = () => <p className="p-6 text-gray-500">Loading…</p>;

export const Alert = ({ children }) =>
  children ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-red-600">{children}</p> : null;

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/30 p-4">
      <Card className="max-h-full w-full max-w-md overflow-y-auto p-5">
        <div className="mb-3 flex justify-between font-semibold">
          {title}
          <button onClick={onClose} aria-label="Close"><FiX /></button>
        </div>
        {children}
      </Card>
    </div>
  );
}
