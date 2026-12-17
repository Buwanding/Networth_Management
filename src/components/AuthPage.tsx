import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Wallet, ShieldCheck, TrendingUp } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../hooks/reduxHooks";
import {
  loginRequest,
  registerRequest,
  clearAuthMessage,
} from "../features/auth/authSlice";
import {
  selectAuthenticated,
  selectAuthLoading,
  selectAuthError,
  selectAuthNotice,
} from "../features/auth/authSelectors";

export default function AuthPage({ mode }: { mode: "login" | "register" }) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authenticated = useAppSelector(selectAuthenticated);
  const loading = useAppSelector(selectAuthLoading);
  const error = useAppSelector(selectAuthError);
  const notice = useAppSelector(selectAuthNotice);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  if (authenticated) return <Navigate to="/" replace />;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(clearAuthMessage());
    if (mode === "login") dispatch(loginRequest({ email, password }));
    else dispatch(registerRequest({ fullName: name, email, password }));
  };
  return (
    <main className="min-h-screen bg-slate-950 text-white lg:grid lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-emerald-500 via-teal-600 to-slate-900 p-12 lg:flex">
        <div className="flex items-center gap-3 text-xl font-bold">
          <span className="rounded-xl bg-white/15 p-2">
            <Wallet />
          </span>{" "}
          Worthwise
        </div>
        <div className="max-w-lg">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[.25em] text-emerald-100">
            Your money, in perspective
          </p>
          <h1 className="text-5xl font-bold leading-tight">
            Know what you own. Track what you owe.
          </h1>
          <p className="mt-6 text-lg leading-8 text-emerald-50">
            A clearer picture of your net worth, savings, lending, and financial
            progress.
          </p>
          <div className="mt-10 flex gap-6 text-sm text-emerald-50">
            <span className="flex items-center gap-2">
              <ShieldCheck size={18} /> Private by design
            </span>
            <span className="flex items-center gap-2">
              <TrendingUp size={18} /> Track progress
            </span>
          </div>
        </div>
        <p className="text-sm text-emerald-100/70">
          Personal finance workspace · PHP
        </p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 text-xl font-bold lg:hidden">
            <span className="rounded-xl bg-emerald-500 p-2">
              <Wallet />
            </span>{" "}
            Worthwise
          </div>
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
            {mode === "login" ? "Welcome back" : "Get started"}
          </p>
          <h2 className="mt-3 text-3xl font-bold">
            {mode === "login"
              ? "Sign in to your account"
              : "Create your account"}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Your financial information stays private to your account.
          </p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            {mode === "register" && (
              <label className="block text-sm text-slate-300">
                Full name
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="field-dark mt-2"
                  placeholder="Your name"
                />
              </label>
            )}
            <label className="block text-sm text-slate-300">
              Email address
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field-dark mt-2"
                placeholder="you@example.com"
              />
            </label>
            <label className="block text-sm text-slate-300">
              Password
              <input
                required
                minLength={8}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field-dark mt-2"
                placeholder="At least 8 characters"
              />
            </label>
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300"
              >
                {error}
              </p>
            )}
            {notice && (
              <p
                role="status"
                className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300"
              >
                {notice}
              </p>
            )}
            <button
              disabled={loading}
              className="w-full rounded-xl bg-emerald-500 px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {loading
                ? "Please wait…"
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}
            </button>
          </form>
          <p className="mt-7 text-center text-sm text-slate-400">
            {mode === "login"
              ? "New to Worthwise?"
              : "Already have an account?"}{" "}
            <Link
              className="font-semibold text-emerald-400 hover:text-emerald-300"
              to={mode === "login" ? "/register" : "/login"}
            >
              {mode === "login" ? "Create account" : "Sign in"}
            </Link>
          </p>
          <button
            onClick={() => navigate("/login")}
            className="mt-8 w-full text-center text-xs text-slate-600 hover:text-slate-400"
          >
            Worthwise · Personal finance tracker
          </button>
        </div>
      </section>
    </main>
  );
}
