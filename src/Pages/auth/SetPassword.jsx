import React from 'react';
import { useParams } from 'react-router-dom';

export default function SetPassword() {
  const { token } = useParams();

  return (
    <div>
      <h1>Set College Admin Password</h1>
      <p>Setup token: {token}</p>
    </div>
  );
}
