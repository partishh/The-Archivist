import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authcontext';

function getAuthErrorMessage(code, status, message) {
  if (code === 'auth/configuration-missing') return 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env and restart dev server.';
  if (status === 429) return 'Too many sign-up attempts right now. Wait a minute and try again.';
  if (code === 'user_already_exists') return 'This email is already registered.';
  if (code === 'invalid_email') return 'Enter a valid email address.';
  if (code === 'weak_password') return 'Use a stronger password (at least 6 chars).';
  if (code === 'network_error') return 'Network error while contacting Supabase. Check connection and retry.';
  if (typeof message === 'string' && message.length > 0) return message;
  return 'Could not create account. Please try again.';
}

export default function Signup() {
  const { signup, user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to="/scriptorium" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await signup(form.email, form.password);
      navigate('/scriptorium', { replace: true });
    } catch (err) {
      setError(getAuthErrorMessage(err?.code, err?.status, err?.message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-(--neutral) px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl border border-(--line) bg-(--line)/10 p-8"
      >
        <p className="text-[10px] uppercase tracking-[0.35em] text-(--primary) font-black font-['Space_Grotesk'] mb-3">
          Begin Archive
        </p>
        <h1 className="text-4xl font-['Newsreader'] mb-6">Create Account</h1>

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
          <input
            type="password"
            required
            minLength={6}
            value={form.confirmPassword}
            onChange={(event) => setForm((prev) => ({ ...prev, confirmPassword: event.target.value }))}
            placeholder="Confirm password"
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
          disabled={submitting}
          className="w-full mt-6 px-6 py-3 rounded-full bg-(--tertiary) text-(--neutral) text-[11px] tracking-[0.2em] uppercase font-black font-['Space_Grotesk'] disabled:opacity-60"
        >
          {submitting ? 'Creating...' : 'Create account'}
        </button>

        <p className="mt-5 text-sm text-(--tertiary)/70 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-(--primary) font-semibold">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}
