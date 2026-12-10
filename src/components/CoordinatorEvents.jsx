
import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './CoordinatorEvents.css'
import NavBar from '../components/NavBar'

import { apiRequest } from '../services/api'

export default function CoordinatorEvents() {

    const navigate = useNavigate()

    const [events, setEvents] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {

        const fetchEvents = async () => {

            try {
                const data = await apiRequest('/events/coordinator/events')
                setEvents(data.events || [])
            } catch (error) {
                console.log("Error fetching events:", error)
                alert(error.message)
            } finally {
                setLoading(false)
            }
        }

        fetchEvents()

    }, [])

    if (loading) {
        return <h2>Loading events...</h2>
    }

        return (
        <div>

            <NavBar />

            <h1>My Events</h1>

            {events.length === 0 ? (
                <p>You haven't created any events yet.</p>
            ) : (

                events.map((event) => (
                    <div
                        className="event_container"
                        key={event._id}
                        onClick={() => navigate(`/coordinator/events/${event._id}`)}
                    >
                        <h3>{event.title}</h3>
                        <p>Venue: {event.venue}</p>
                        <p>Date: {event.date}</p>
                        <hr />
                    </div>
                ))

            )}

        </div>
    )
}
