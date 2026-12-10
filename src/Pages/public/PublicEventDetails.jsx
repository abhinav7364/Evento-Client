import React from 'react';
import { useParams } from 'react-router-dom';

export default function PublicEventDetails() {
  const { id } = useParams();

  return (
    <div>
      <h1>Event Details</h1>
      <p>Event ID: {id}</p>
    </div>
  );
}
