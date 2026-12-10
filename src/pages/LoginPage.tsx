import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import FormField from '../components/FormField';
import { Alert } from '../components/StatusViews';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { friendlyAuthError, login, resetPassword } from '../services/authService';
import { validateEmail } from '../utils/validators';

export default function LoginPage() {
  useDocumentTitle('Sign in');
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = { email: validateEmail(email), password: password ? '' : 'Password is required.' };
    setErrors(found);
    setFormError('');
    if (found.email || found.password) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
      showToast('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    const err = validateEmail(email);
    if (err) {
      setErrors({ email: 'Enter your email above first, then click "Forgot password".' });
      return;
    }
    try {
      await resetPassword(email.trim());
      showToast('Password reset link sent. Check your inbox.', 'info');
    } catch (e) {
      setFormError(friendlyAuthError(e));
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-hero" aria-hidden="true">
        <img src="/favicon.svg" alt="" width={64} height={64} />
        <h2>Sorsogon State University</h2>
        <p>Bulan Campus · College of Information and Communication Technology</p>
        <ul>
          <li>View your student record anytime</li>
          <li>Get campus announcements in real time</li>
          <li>Keep your contact details up to date</li>
        </ul>
      </section>
      <main className="auth-card">
        <h1>Sign in</h1>
        <p className="muted">Use the email registered with the CICT office.</p>
        {formError && <Alert>{formError}</Alert>}
        <form onSubmit={handleSubmit} noValidate className="form-stack">
          <FormField
            id="email"
            type="email"
            label="Email"
            required
            autoComplete="email"
            value={email}
            onChange={setEmail}
            error={errors.email}
          />
          <FormField
            id="password"
            type={showPassword ? 'text' : 'password'}
            label="Password"
            required
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
            error={errors.password}
          />
          <div className="row-between">
            <label className="checkbox">
              <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
              Show password
            </label>
            <button type="button" className="link-btn" onClick={handleForgot}>
              Forgot password?
            </button>
          </div>
          <Button type="submit" loading={loading} className="btn--block">
            Sign in
          </Button>
        </form>
        <p className="auth-switch">
          No account yet? <Link to="/register">Create one</Link>
        </p>
      </main>
    </div>
  );
}
