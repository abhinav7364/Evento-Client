import React from 'react'
import { useNavigate } from 'react-router-dom'
import NavBar from '../components/NavBar'

export default function Home() {

    const navigate = useNavigate()

    return (
        <div>

            <NavBar />

        
            <button onClick={() => navigate('/events')}>
                view Events
            </button>

            <button onClick={() => navigate('/add')}>
                Add events
            </button>

        </div>
    )
}
