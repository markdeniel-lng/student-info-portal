import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import FormField from '../components/FormField';
import { Alert } from '../components/StatusViews';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { friendlyAuthError, register } from '../services/authService';
import { validateEmail, validateName, validatePassword } from '../utils/validators';

interface RegisterValues {
  displayName: string;
  email: string;
  password: string;
  confirm: string;
}

function passwordStrength(pw: string): { score: number; label: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return { score, label: ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][score] };
}

export default function RegisterPage() {
  useDocumentTitle('Create account');
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState<RegisterValues>({ displayName: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Partial<RegisterValues>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (key: keyof RegisterValues) => (v: string) => {
    setValues((p) => ({ ...p, [key]: v }));
    if (errors[key]) setErrors((p) => ({ ...p, [key]: '' })); // clear error as the user fixes it
  };

  const validate = (v: RegisterValues): Partial<RegisterValues> => {
    const e: Partial<RegisterValues> = {
      displayName: validateName(v.displayName, 'Full name'),
      email: validateEmail(v.email),
      password: validatePassword(v.password),
      confirm: !v.confirm ? 'Please confirm your password.' : v.confirm !== v.password ? 'Passwords do not match.' : '',
    };
    return Object.fromEntries(Object.entries(e).filter(([, msg]) => msg));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length) return;
    setLoading(true);
    try {
      await register(values.displayName.trim(), values.email.trim(), values.password);
      showToast('Account created. Welcome to the portal!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setFormError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const strength = passwordStrength(values.password);

  return (
    <div className="auth-page">
      <section className="auth-hero" aria-hidden="true">
        <img src="/favicon.svg" alt="" width={64} height={64} />
        <h2>Create your portal account</h2>
        <p>Register with the same email the CICT office has on file so your student record is linked automatically.</p>
      </section>
      <main className="auth-card">
        <h1>Create account</h1>
        {formError && <Alert>{formError}</Alert>}
        <form onSubmit={handleSubmit} noValidate className="form-stack">
          <FormField id="displayName" label="Full name" required autoComplete="name" value={values.displayName} onChange={set('displayName')} error={errors.displayName} />
          <FormField id="email" type="email" label="Email" required autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
          <FormField
            id="password"
            type="password"
            label="Password"
            required
            autoComplete="new-password"
            value={values.password}
            onChange={set('password')}
            error={errors.password}
            hint="At least 8 characters with letters and numbers."
          />
          {values.password && (
            <div className="strength" aria-live="polite">
              <div className="strength__bar">
                <span className={`strength__fill strength__fill--${strength.score}`} style={{ width: `${(strength.score / 4) * 100}%` }} />
              </div>
              <small>Strength: {strength.label}</small>
            </div>
          )}
          <FormField id="confirm" type="password" label="Confirm password" required autoComplete="new-password" value={values.confirm} onChange={set('confirm')} error={errors.confirm} />
          <Button type="submit" loading={loading} className="btn--block">
            Create account
          </Button>
        </form>
        <p className="auth-switch">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </main>
    </div>
  );
}
