import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { apiRequest } from '../services/api';

const ROLE_HOME_ROUTES = {
  student: '/student/dashboard',
  coordinator: '/coordinator/dashboard',
  collegeAdmin: '/college-admin/dashboard',
  platformAdmin: '/platform-admin/dashboard',
};

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier: formData.identifier,
          password: formData.password,
        }),
      });

      localStorage.setItem('accesstoken', data.accesstoken);
      if (data.refreshtoken) {
        localStorage.setItem('refreshtoken', data.refreshtoken);
      }
      if (data.role) {
        localStorage.setItem('role', data.role);
      }

      navigate(ROLE_HOME_ROUTES[data.role] || '/home');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='w-full py-2'>
      <div className='mb-7'>
        <h2 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>Welcome back</h2>
        <p className='text-sm text-text-muted mt-1.5'>
          Sign in with your email or coordinator username to continue.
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

      <form onSubmit={handleSubmit} className='space-y-5'>
        <div>
          <label htmlFor='login-identifier' className='block text-sm font-medium text-text mb-1.5'>
            Email or Username
          </label>
          <div className='relative'>
            <Mail
              size={17}
              className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
            />
            <input
              id='login-identifier'
              type='text'
              name='identifier'
              value={formData.identifier}
              placeholder='Enter your email or username'
              onChange={handleChange}
              required
              className='w-full rounded-xl border border-border-strong bg-bg/50 pl-10 pr-4 py-3 text-sm text-text placeholder:text-text-subtle focus:bg-surface focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-colors'
            />
          </div>
        </div>

        <div>
          <div className='flex items-center justify-between mb-1.5'>
            <label htmlFor='login-password' className='block text-sm font-medium text-text'>
              Password
            </label>
            <Link
              to='/forgot-password'
              className='text-xs font-semibold text-primary hover:text-primary-dark hover:underline'
            >
              Forgot password?
            </Link>
          </div>
          <div className='relative'>
            <Lock
              size={17}
              className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
            />
            <input
              id='login-password'
              type={showPassword ? 'text' : 'password'}
              name='password'
              value={formData.password}
              placeholder='Enter your password'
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
          <span>{loading ? 'Signing in...' : 'Sign In'}</span>
          {!loading && <ArrowRight size={16} />}
        </button>
      </form>

      <p className='mt-7 text-center text-sm text-text-muted'>
        New to Evento?{' '}
        <Link
          to='/register'
          className='font-semibold text-primary hover:text-primary-dark hover:underline'
        >
          Create a student account
        </Link>
      </p>
    </div>
  );
}
