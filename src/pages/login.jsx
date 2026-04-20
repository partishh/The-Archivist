import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authcontext';

const LOGIN_COOLDOWN_MS = 2500;

function getAuthErrorMessage(code, status, message) {
  if (code === 'auth/configuration-missing') return 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env and restart dev server.';
  if (status === 429) return 'Too many login attempts right now. Wait a minute and try again.';
  if (code === 'invalid_credentials') return 'Invalid email or password.';
  if (code === 'email_not_confirmed') return 'Confirm your email first, then log in.';
  if (code === 'over_request_rate_limit') return 'Too many attempts. Try again later.';
  if (code === 'network_error') return 'Network error while contacting Supabase. Check connection and retry.';
  if (typeof message === 'string' && message.length > 0) return message;
  return 'Could not log in. Please try again.';
}

export default function Login() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cooldownActive, setCooldownActive] = useState(false);
  const cooldownTimerRef = useRef(null);

  const from = location.state?.from?.pathname || '/scriptorium';

  if (!loading && user) {
    return <Navigate to={from} replace />;
  }

  useEffect(() => () => {
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    // Prevent double-taps
    if (submitting || cooldownActive) return;

    setSubmitting(true);
    setError('');
    setCooldownActive(true);

    // Start cooldown timer
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    cooldownTimerRef.current = setTimeout(() => {
      setCooldownActive(false);
    }, LOGIN_COOLDOWN_MS);

    try {
      // .trim() handles accidental whitespace
      await login(form.email.trim(), form.password.trim());
      // Navigation usually unmounts the component, so no need to setSubmitting(false) here
      navigate(from, { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err?.code, err?.status, err?.message));
      setSubmitting(false); // Only reset if we are still on this page
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-(--neutral) px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl border border-(--line) bg-(--line)/10 p-8"
      >
        <p className="text-[10px] uppercase tracking-[0.35em] text-(--primary) font-black font-['Space_Grotesk'] mb-3">
          Welcome Back
        </p>
        <h1 className="text-4xl font-['Newsreader'] mb-6">Log In</h1>

        <div className="space-y-4">
          <input
            type="email"
            required
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            placeholder="Email"
            className="w-full rounded-xl border border-(--line) bg-(--neutral) px-4 py-3 outline-none focus:border-(--primary)"
          />
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
            placeholder="Password"
            className="w-full rounded-xl border border-(--line) bg-(--neutral) px-4 py-3 outline-none focus:border-(--primary)"
          />
        </div>

        {error && (
          <p className="mt-4 text-sm text-red-700 bg-red-100 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || cooldownActive}
          className="w-full mt-6 px-6 py-3 rounded-full bg-(--tertiary) text-(--neutral) text-[11px] tracking-[0.2em] uppercase font-black font-['Space_Grotesk'] disabled:opacity-60"
        >
          {submitting ? 'Logging in...' : cooldownActive ? 'Please wait...' : 'Log In'}
        </button>

        <p className="mt-5 text-sm text-(--tertiary)/70 text-center">
          No account yet?{' '}
          <Link to="/signup" className="text-(--primary) font-semibold">
            Create one
          </Link>
        </p>
      </form>
    </div>
  );
}
