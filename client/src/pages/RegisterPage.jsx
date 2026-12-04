import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

async function post(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) {
    const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    throw new Error(msg || 'Request failed');
  }
  return data;
}

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // one handler for all fields, using the input's name attribute
  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await post('/auth/register', form);
      const { access_token } = await post('/auth/login', {
        email: form.email,
        password: form.password,
      });
      login(access_token);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message); // e.g. "Email already registered"
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container narrow">
      <h1>Create an account</h1>
      <form onSubmit={handleSubmit} className="form">
        <label>
          Name
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} required />
        </label>
        <label>
          Password (min 8 characters)
          <input name="password" type="password" value={form.password}
                 onChange={handleChange} minLength={8} required />
        </label>
        {error && <p className="state error">{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Register'}
        </button>
      </form>
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </main>
  );
}