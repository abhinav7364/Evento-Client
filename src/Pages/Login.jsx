import React, { useState } from 'react';
import './Login.css';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { apiRequest } from '../services/api';

const ROLE_HOME_ROUTES = {
  student: '/student/dashboard',
  coordinator: '/coordinator/dashboard',
  collegeAdmin: '/college-admin/dashboard',
  platformAdmin: '/platform-admin/dashboard',
};

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier: formData.identifier,
          password: formData.password,
        }),
      });

      localStorage.setItem('accesstoken', data.accesstoken);
      if (data.refreshtoken) {
        localStorage.setItem('refreshtoken', data.refreshtoken);
      }
      if (data.role) {
        localStorage.setItem('role', data.role);
      }

      navigate(ROLE_HOME_ROUTES[data.role] || '/home');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='main'>
      <div className='box'>
        <form onSubmit={handleSubmit} className='login_form'>
          <h2 className='title'>EVENTO</h2>

          {error && <p>{error}</p>}

          <div className='login_container'>
            <div className='login_card'>
              <label>Email or Username</label>
              <Mail />
            </div>
            <input
              type='text'
              name='identifier'
              value={formData.identifier}
              placeholder='Enter your email or username'
              onChange={handleChange}
              required
            />
          </div>

          <div className='login_container'>
            <div className='login_card'>
              <label>Password</label>
              <Lock />
            </div>
            <input
              type='password'
              name='password'
              value={formData.password}
              placeholder='Enter your password'
              onChange={handleChange}
              required
            />
          </div>

          <div className='forgot_password'>
            <Link to='/forgot-password'>forgot password</Link>
          </div>

          <button type='submit' className='login_btn' disabled={loading}>
            {loading ? 'LOGGING IN...' : 'LOGIN'}
          </button>

          <div>
            <span>new account? </span>
            <Link to='/register' className='sign_up'>
              sign up
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
