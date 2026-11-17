import React, { useEffect, useState } from 'react'
import EventRegister from './components/EventRegister'

import './App.css'
import CoordinatorRegister from './components/coordinatorRegister'
import Dashboard from './components/Dashboard'
import { BrowserRouter, Route, Router, Routes } from 'react-router-dom'
import Login from './components/Login'
import Home from './Pages/Home'
import CoordinatorEvents from './components/CoordinatorEvents'
import EventDetails from './components/EventDetails'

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

          <Route 
            path='/home' element={<Home />}
          />

          <Route
            path='/add' element={<EventRegister />} 
          />

          <Route 
            path='/events' element={<CoordinatorEvents />}
          />

          <Route
              path="/coordinator/events/:id"
              element={<EventDetails />}
          />

          {/* <Route 
            path='nav' element={<NavBar />}
          /> */}


        </Routes>
      </BrowserRouter>
    </div>
  )
}
