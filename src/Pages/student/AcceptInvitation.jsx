import React from 'react';
import { useParams } from 'react-router-dom';

export default function AcceptInvitation() {
  const { token } = useParams();

  return (
    <div>
      <h1>Team Invitation</h1>
      <p>Invitation token: {token}</p>
    </div>
  );
}
