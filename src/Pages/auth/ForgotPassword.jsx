import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='w-full py-2'>
      <div className='mb-7'>
        <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>Forgot Password</h1>
        <p className='text-sm text-text-muted mt-1.5'>
          Enter your registered email and we&apos;ll send you a reset link.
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
          <label htmlFor='forgot-email' className='block text-sm font-medium text-text mb-1.5'>
            Email
          </label>
          <div className='relative'>
            <Mail
              size={17}
              className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
            />
            <input
              id='forgot-email'
              type='email'
              value={email}
              placeholder='Enter your email address'
              onChange={(e) => setEmail(e.target.value)}
              required
              className='w-full rounded-xl border border-border-strong bg-bg/50 pl-10 pr-4 py-3 text-sm text-text placeholder:text-text-subtle focus:bg-surface focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-colors'
            />
          </div>
        </div>

        <button
          type='submit'
          disabled={loading}
          className='w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm'
        >
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>

      <p className='mt-7 text-center text-sm'>
        <Link
          to='/login'
          className='inline-flex items-center gap-1.5 font-semibold text-primary hover:text-primary-dark hover:underline'
        >
          <ArrowLeft size={15} />
          <span>Back to Login</span>
        </Link>
      </p>
    </div>
  );
}
