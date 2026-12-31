import { useState } from "react";
import { signInLocal, signUpLocal, resetPasswordLocal } from "../services/localAuth";

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetError, setResetError] = useState("");

  const simpleEmailValid = (e) => e && e.indexOf("@") !== -1 && e.indexOf(".") !== -1;

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setError("");

    if (!simpleEmailValid(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      const result =
        mode === "signin" ? await signInLocal(email, password) : await signUpLocal(email, password);
      onLogin(result.user);
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setResetError("");
    if (!simpleEmailValid(resetEmail)) {
      setResetError("Please enter a valid email.");
      return;
    }
    if (!resetPassword || resetPassword.length < 6) {
      setResetError("New password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      await resetPasswordLocal(resetEmail, resetPassword);
      const result = await signInLocal(resetEmail, resetPassword);
      onLogin(result.user);
    } catch (err) {
      setResetError(err.message || "Reset failed.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-primary placeholder:text-faint outline-none transition focus:border-brand-violet/60 focus:bg-white/[0.07]";

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4 text-primary">
      <div className="glass-panel-strong w-full max-w-md rounded-[28px] p-8 shadow-glass">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-teal ring-1 ring-white/10">
          IoT Freshness
        </div>
        <h1 className="font-display mt-6 text-3xl font-semibold text-white">
          Fruit
        </h1>
        <p className="mt-2 text-sm text-muted">Sign in to monitor live spoilage telemetry.</p>

        <div className="mt-6 flex gap-2 rounded-2xl bg-white/5 p-1">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              mode === "signin" ? "glass-panel-strong text-primary" : "text-muted hover:text-primary"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              mode === "signup" ? "glass-panel-strong text-primary" : "text-muted hover:text-primary"
            }`}
          >
            Create Account
          </button>
        </div>

        {showReset ? (
          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="text-sm text-muted">Email</span>
              <input
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                type="email"
                placeholder="you@example.com"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="text-sm text-muted">New Password</span>
              <input
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                type="password"
                placeholder="New password"
                className={inputClass}
              />
            </label>

            {resetError ? <p className="text-sm text-state-spoiled">{resetError}</p> : null}

            <div className="flex gap-2">
              <button
                onClick={handleReset}
                disabled={loading}
                className="flex-1 rounded-2xl bg-state-warning px-4 py-3 font-semibold text-slate-950 transition hover:brightness-95 disabled:opacity-60"
              >
                Reset Password
              </button>
              <button
                onClick={() => setShowReset(false)}
                className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-primary transition hover:bg-white/10"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <label className="block">
              <span className="text-sm text-muted">Email</span>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="you@example.com"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="text-sm text-muted">Password</span>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder="Enter your password"
                className={inputClass}
              />
            </label>

            {error ? <p className="text-sm text-state-spoiled">{error}</p> : null}

            <div className="flex items-center justify-between pt-1">
              <button
                type="submit"
                disabled={loading}
                className="rounded-2xl px-5 py-3 font-semibold text-slate-950 transition disabled:opacity-60"
                style={{ background: "linear-gradient(120deg, #a892ff, #2dd4bf)" }}
              >
                {loading ? "Please wait..." : mode === "signin" ? "Sign In" : "Create Account"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowReset(true);
                  setResetEmail(email);
                }}
                className="text-sm text-muted underline decoration-white/20 underline-offset-4 hover:text-primary"
              >
                Forgot password?
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
