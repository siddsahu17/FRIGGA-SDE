// The registration page.
import { Link, Navigate } from 'react-router';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useForm } from '../hooks/useForm.js';
import { validateRegister } from '../utils/validation.js';

/** Registration form. A new user is logged in at once and sent to the dashboard. */
export default function RegisterPage() {
  const { user, register } = useAuth();
  const { isSubmitting, handleSubmit, getFieldProps } = useForm({
    initialValues: { name: '', email: '', password: '' },
    validate: validateRegister,
    onSubmit: register,
  });

  if (user) return <Navigate to="/" replace />;

  return (
    <section className="card auth-card">
      <h1>Create your account</h1>
      <form onSubmit={handleSubmit} noValidate>
        <FormField label="Name" autoComplete="name" {...getFieldProps('name')} />
        <FormField label="Email" type="email" autoComplete="email" {...getFieldProps('email')} />
        <FormField
          label="Password (at least 8 characters)"
          type="password"
          autoComplete="new-password"
          {...getFieldProps('password')}
        />
        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
}
