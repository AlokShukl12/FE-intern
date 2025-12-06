import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const Input = ({ label, ...props }) => (
  <label className="field">
    <span>{label}</span>
    <input {...props} required />
  </label>
);

const AuthModal = ({ open, mode, onClose, onModeChange }) => {
  const { signup, login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    try {
      if (mode === 'signup') {
        signup(form);
      } else {
        login(form);
      }
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div>
            <p className="eyebrow">Account</p>
            <h3>{mode === 'signup' ? 'Create an account' : 'Welcome back'}</h3>
            <p className="muted">
              Save your details, track orders, and leave glowing reviews.
            </p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <Input
              label="Full name"
              placeholder="Ishita Saxena"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          )}
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          {error && <div className="error">{error}</div>}

          <button className="primary" type="submit">
            {mode === 'signup' ? 'Create account' : 'Log in'}
          </button>

          <p className="muted center">
            {mode === 'signup' ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              className="link-btn"
              type="button"
              onClick={() => onModeChange(mode === 'signup' ? 'login' : 'signup')}
            >
              {mode === 'signup' ? 'Log in' : 'Sign up'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default AuthModal;
