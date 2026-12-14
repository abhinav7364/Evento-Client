import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function StudentRegistration() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const data = await apiRequest('/auth/user/register', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setMessage(data.message || 'Student registered successfully');
      setTimeout(() => navigate('/login'), 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='w-full py-2'>
      <div className='mb-7'>
        <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
          Create Student Account
        </h1>
        <p className='text-sm text-text-muted mt-1.5'>
          Join Evento to discover college fests and register for events.
        </p>
      </div>

      {error && (
        <div
          role='alert'
          className='mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
        >
          <AlertCircle size={17} className='shrink-0 mt-0.5' />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div
          role='status'
          className='mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700'
        >
          <CheckCircle2 size={17} className='shrink-0 mt-0.5' />
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className='space-y-5'>
        <div>
          <label htmlFor='reg-username' className='block text-sm font-medium text-text mb-1.5'>
            Username
          </label>
          <div className='relative'>
            <User
              size={17}
              className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
            />
            <input
              id='reg-username'
              type='text'
              name='username'
              value={formData.username}
              placeholder='Choose a username'
              onChange={handleChange}
              required
              className='w-full rounded-xl border border-border-strong bg-bg/50 pl-10 pr-4 py-3 text-sm text-text placeholder:text-text-subtle focus:bg-surface focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-colors'
            />
          </div>
        </div>

        <div>
          <label htmlFor='reg-email' className='block text-sm font-medium text-text mb-1.5'>
            Email
          </label>
          <div className='relative'>
            <Mail
              size={17}
              className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
            />
            <input
              id='reg-email'
              type='email'
              name='email'
              value={formData.email}
              placeholder='you@college.edu'
              onChange={handleChange}
              required
              className='w-full rounded-xl border border-border-strong bg-bg/50 pl-10 pr-4 py-3 text-sm text-text placeholder:text-text-subtle focus:bg-surface focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-colors'
            />
          </div>
        </div>

        <div>
          <label htmlFor='reg-password' className='block text-sm font-medium text-text mb-1.5'>
            Password
          </label>
          <div className='relative'>
            <Lock
              size={17}
              className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
            />
            <input
              id='reg-password'
              type={showPassword ? 'text' : 'password'}
              name='password'
              value={formData.password}
              placeholder='Create a password'
              onChange={handleChange}
              required
              className='w-full rounded-xl border border-border-strong bg-bg/50 pl-10 pr-11 py-3 text-sm text-text placeholder:text-text-subtle focus:bg-surface focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-colors'
            />
            <button
              type='button'
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className='absolute right-3 top-1/2 -translate-y-1/2 p-1 text-text-subtle hover:text-text transition-colors'
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <button
          type='submit'
          disabled={loading}
          className='w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm'
        >
          <span>{loading ? 'Registering...' : 'Register'}</span>
          {!loading && <ArrowRight size={16} />}
        </button>
      </form>

      <p className='mt-7 text-center text-sm text-text-muted'>
        Already have an account?{' '}
        <Link
          to='/login'
          className='font-semibold text-primary hover:text-primary-dark hover:underline'
        >
          Login
        </Link>
      </p>
    </div>
  );
}
