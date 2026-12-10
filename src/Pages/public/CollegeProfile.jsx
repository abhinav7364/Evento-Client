import React from 'react';
import { useParams } from 'react-router-dom';

export default function CollegeProfile() {
  const { id } = useParams();

  return (
    <div>
      <h1>College Profile</h1>
      <p>College ID: {id}</p>
    </div>
  );
}
