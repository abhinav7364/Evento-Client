import React from 'react'
import './Dashboard.css'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  return (
    <div className='main'>
      
      <div className='container'>
        <Link to="/coordinator/register" className='register'>
            Register
        </Link>
        <Link to='/login' className='login'>
            Login
        </Link>
      </div>

    </div>
  );
}
