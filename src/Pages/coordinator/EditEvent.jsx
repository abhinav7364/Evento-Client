import React from 'react';
import { useParams } from 'react-router-dom';

export default function EditEvent() {
  const { id } = useParams();

  return (
    <div>
      <h1>Edit Event</h1>
      <p>Event ID: {id}</p>
    </div>
  );
}
