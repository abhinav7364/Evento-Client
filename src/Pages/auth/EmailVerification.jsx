import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, MailCheck } from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function EmailVerification() {
  const { token } = useParams();
  const [status, setStatus] = useState('Verifying your email...');
  const [error, setError] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const data = await apiRequest(`/auth/verify-email/${token}`);
        setStatus(data.message || 'Email verified successfully');
      } catch (err) {
        setStatus('');
        setError(err.message);
      }
    };

    verify();
  }, [token]);

  const isVerifying = status === 'Verifying your email...' && !error;

  return (
    <div className='w-full max-w-md bg-surface border border-border rounded-2xl shadow-sm p-6 sm:p-8 text-center'>
      <div className='inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary-bg text-primary mb-4'>
        {isVerifying ? <Loader2 size={22} className='animate-spin' /> : <MailCheck size={22} />}
      </div>

      <h1 className='text-2xl font-bold text-text tracking-tight mb-2'>Email Verification</h1>
      <p className='text-sm text-text-muted mb-6'>
        Confirming your student email address for Evento.
      </p>

      {status && (
        <div
          role='status'
          className='mb-6 flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700'
        >
          {!isVerifying && <CheckCircle2 size={17} className='shrink-0' />}
          <span>{status}</span>
        </div>
      )}

      {error && (
        <div
          role='alert'
          className='mb-6 flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700'
        >
          <AlertCircle size={17} className='shrink-0' />
          <span>{error}</span>
        </div>
      )}

      <Link
        to='/login'
        className='w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark transition-colors shadow-xs'
      >
        <span>Go to Login</span>
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
