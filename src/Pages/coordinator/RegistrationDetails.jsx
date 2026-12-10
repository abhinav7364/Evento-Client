import React from 'react';
import { useParams } from 'react-router-dom';

export default function RegistrationDetails() {
  const { id } = useParams();

  return (
    <div>
      <h1>Registration Details</h1>
      <p>Registration ID: {id}</p>
    </div>
  );
}
