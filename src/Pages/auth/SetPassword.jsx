import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function SetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [accountInfo, setAccountInfo] = useState(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await apiRequest(`/auth/verify-setup/${token}`);
        setTokenValid(true);
        setAccountInfo(res.data || null);
      } catch (err) {
        setError(err.message);
        setTokenValid(false);
      } finally {
        setChecking(false);
      }
    };

    verify();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest(`/auth/set-password/${token}`, {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      setMessage(res.message || 'Password set successfully. You can now log in.');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className='w-full py-8 text-center'>
        <Loader2 size={24} className='animate-spin text-primary mx-auto mb-3' />
        <p className='text-sm text-text-muted'>Verifying setup link...</p>
      </div>
    );
  }

  return (
    <div className='w-full py-2'>
      <div className='mb-7'>
        <div className='inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary-bg text-primary mb-3'>
          <ShieldCheck size={20} />
        </div>
        <h1 className='text-2xl sm:text-3xl font-bold text-text tracking-tight'>
          Set College Admin Password
        </h1>
        <p className='text-sm text-text-muted mt-1.5'>
          Create a secure password to activate your College Admin account.
        </p>
      </div>

      {accountInfo && (
        <div className='mb-5 rounded-xl border border-border bg-primary-bg/60 px-4 py-3 text-sm text-text'>
          <span className='font-semibold'>Account:</span> {accountInfo.username} ({accountInfo.email})
        </div>
      )}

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

      {tokenValid ? (
        <form onSubmit={handleSubmit} className='space-y-5'>
          <div>
            <label htmlFor='setup-password' className='block text-sm font-medium text-text mb-1.5'>
              New Password
            </label>
            <div className='relative'>
              <Lock
                size={17}
                className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
              />
              <input
                id='setup-password'
                type='password'
                value={password}
                placeholder='At least 6 characters'
                onChange={(e) => setPassword(e.target.value)}
                required
                className='w-full rounded-xl border border-border-strong bg-bg/50 pl-10 pr-4 py-3 text-sm text-text placeholder:text-text-subtle focus:bg-surface focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-colors'
              />
            </div>
          </div>

          <div>
            <label htmlFor='setup-confirm' className='block text-sm font-medium text-text mb-1.5'>
              Confirm Password
            </label>
            <div className='relative'>
              <Lock
                size={17}
                className='absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none'
              />
              <input
                id='setup-confirm'
                type='password'
                value={confirmPassword}
                placeholder='Re-enter password'
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className='w-full rounded-xl border border-border-strong bg-bg/50 pl-10 pr-4 py-3 text-sm text-text placeholder:text-text-subtle focus:bg-surface focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-colors'
              />
            </div>
          </div>

          <button
            type='submit'
            disabled={submitting}
            className='w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm'
          >
            {submitting ? 'Setting Password...' : 'Set Password'}
          </button>
        </form>
      ) : (
        <p className='text-center text-sm'>
          <Link
            to='/login'
            className='inline-flex items-center gap-1.5 font-semibold text-primary hover:text-primary-dark hover:underline'
          >
            <ArrowLeft size={15} />
            <span>Back to Login</span>
          </Link>
        </p>
      )}
    </div>
  );
}
