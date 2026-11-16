import React, { useEffect, useState } from 'react'
import EventRegister from './components/EventRegister'

import './App.css'
import CoordinatorRegister from './components/coordinatorRegister'
import Dashboard from './components/Dashboard'
import { BrowserRouter, Route, Router, Routes } from 'react-router-dom'
import Login from './components/login'

export default function App() {

  return (
    <div>
      
      <BrowserRouter>
        <Routes>

          <Route path='/' element={<Dashboard />} />

          <Route 
            path='/coordinator/register' element={<CoordinatorRegister />}
          />

          <Route 
            path='/login' element={<Login />}
          />

        </Routes>
      </BrowserRouter>
    </div>
  )
}
