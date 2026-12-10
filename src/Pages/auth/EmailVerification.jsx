import React from 'react';
import { useParams } from 'react-router-dom';

export default function EmailVerification() {
  const { token } = useParams();

  return (
    <div>
      <h1>Email Verification</h1>
      <p>Verification token: {token}</p>
    </div>
  );
}
