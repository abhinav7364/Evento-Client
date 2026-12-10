import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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

  return (
    <div>
      <h1>Email Verification</h1>
      {status && <p>{status}</p>}
      {error && <p>{error}</p>}
      <p>
        <Link to='/login'>Go to Login</Link>
      </p>
    </div>
  );
}
