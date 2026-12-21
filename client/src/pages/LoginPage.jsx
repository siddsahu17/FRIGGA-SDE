// The login page.
import { Link, Navigate } from 'react-router';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { validateLogin } from '../utils/validation.js';

/** Login form. Logged-in users are sent to the dashboard, including right after logging in. */
export default function LoginPage() {
  const { user, login } = useAuth();
  const { isSubmitting, handleSubmit, getFieldProps } = useForm({
    initialValues: { email: '', password: '' },
    validate: validateLogin,
    onSubmit: login,
  });

  if (user) return <Navigate to="/" replace />;

  return (
    <section className="card auth-card">
      <h1>Log in to ApplyTrack</h1>
      <form onSubmit={handleSubmit} noValidate>
        <FormField label="Email" type="email" autoComplete="email" {...getFieldProps('email')} />
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          {...getFieldProps('password')}
        />
        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p>
        New here? <Link to="/register">Create an account</Link>
      </p>
    </section>
  );
}
