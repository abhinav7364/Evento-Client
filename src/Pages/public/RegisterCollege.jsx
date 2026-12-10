import React, { useState } from 'react';
import { apiRequest } from '../../services/api';

export default function RegisterCollege() {
  const [formData, setFormData] = useState({
    collegeName: '',
    officialEmail: '',
    address: '',
    contactPerson: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const data = await apiRequest('/college/apply', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setMessage(data.message || 'Application submitted successfully');
      setFormData({
        collegeName: '',
        officialEmail: '',
        address: '',
        contactPerson: '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Register Your College</h1>
      {error && <p>{error}</p>}
      {message && <p>{message}</p>}

      <form onSubmit={handleSubmit}>
        <div>
          <label>College Name</label>
          <input
            type='text'
            name='collegeName'
            value={formData.collegeName}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Official Email</label>
          <input
            type='email'
            name='officialEmail'
            value={formData.officialEmail}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Address</label>
          <input
            type='text'
            name='address'
            value={formData.address}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Contact Person</label>
          <input
            type='text'
            name='contactPerson'
            value={formData.contactPerson}
            onChange={handleChange}
            required
          />
        </div>
        <button type='submit' disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Application'}
        </button>
      </form>
    </div>
  );
}
