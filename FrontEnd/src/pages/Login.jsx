import React, { useState } from 'react';
import Register from './Register';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function LoginModal({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      onSuccess?.(data);
      onClose?.();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isRegisterOpen) {
    return <Register onClose={() => setIsRegisterOpen(false)} />;
  }

  return (
    <div className="simple-modal">
      <button type="button" className="btn-close" onClick={onClose}>X</button>
      <h2>Login to site</h2>
      <form onSubmit={handleSubmit}>
        <input name="username" type="text" placeholder="Username" value={formData.username} onChange={handleChange} required /><br/>
        <input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} required /><br/>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </button>
        <button type="button" className="btn-register" onClick={() => setIsRegisterOpen(true)}>Register</button>
      </form>
    </div>
  );
}

export default LoginModal;