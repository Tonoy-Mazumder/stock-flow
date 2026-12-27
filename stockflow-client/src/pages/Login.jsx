import { useState } from "react";
import { Navigate } from "react-router-dom";
import { FiBox } from "react-icons/fi";
import useAuth from "../hooks/useAuth";
import api, { errorText } from "../api/axios";
import { Alert, Button, Card, Input } from "../components/ui";

export default function Login() {
  const { user, login } = useAuth();
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    setBusy(true);
    setError("");
    try {
      if (mode === "login") {
        await login(form);
      } else {
        await api.post("/auth/register", form);
        setMode("login");
        setError("Admin account created. You can sign in now.");
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-bg p-4">
      <Card className="w-full max-w-[382px] p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-white">
            <FiBox size={19} />
          </span>
          <div>
            <p className="text-[16px] font-bold tracking-tight text-ink">StockFlow</p>
            <p className="text-xs text-muted">Inventory management</p>
          </div>
        </div>

        <h1 className="text-[20px] font-semibold text-ink">
          {mode === "login" ? "Sign in" : "Create account"}
        </h1>
        <p className="mt-1 mb-5 text-[13px] text-muted">
          {mode === "login"
            ? "Enter your credentials to continue."
            : "First-time admin setup with your setup key."}
        </p>

        <form onSubmit={submit} className="space-y-3.5">
          <Alert>{error}</Alert>
          {mode === "register" && <Input label="Name" name="name" required />}
          <Input label="Email" name="email" type="email" autoComplete="email" required />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={6}
            required
          />
          {mode === "register" && (
            <Input label="Admin setup key" name="setupKey" type="password" required />
          )}
          <Button className="w-full" disabled={busy}>
            {busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create admin account"}
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-between text-[12px]">
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
            className="font-medium text-primary hover:underline"
          >
            {mode === "login" ? "Create account" : "Back to sign in"}
          </button>
          <span className="text-muted">Contact an admin to reset a password</span>
        </div>
      </Card>
    </div>
  );
}
