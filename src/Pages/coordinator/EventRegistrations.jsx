import React from 'react';
import { useParams } from 'react-router-dom';

export default function EventRegistrations() {
  const { id } = useParams();

  return (
    <div>
      <h1>Event Registrations</h1>
      <p>Registrations for event ID: {id}</p>
    </div>
  );
}
