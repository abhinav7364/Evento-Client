import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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
    return <p>Verifying setup link...</p>;
  }

  return (
    <div>
      <h1>Set College Admin Password</h1>
      {accountInfo && (
        <p>
          Account: {accountInfo.username} ({accountInfo.email})
        </p>
      )}
      {error && <p>{error}</p>}
      {message && <p>{message}</p>}

      {tokenValid ? (
        <form onSubmit={handleSubmit}>
          <div>
            <label>New Password</label>
            <input
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label>Confirm Password</label>
            <input
              type='password'
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button type='submit' disabled={submitting}>
            {submitting ? 'Setting Password...' : 'Set Password'}
          </button>
        </form>
      ) : (
        <p>
          <Link to='/login'>Back to Login</Link>
        </p>
      )}
    </div>
  );
}
