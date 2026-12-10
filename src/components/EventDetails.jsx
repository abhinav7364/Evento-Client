
import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import NavBar from './NavBar'
import { apiRequest } from '../services/api'

export default function EventDetails() {

    // Get event ID from URL
    const { id } = useParams()

    const [event, setEvent] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {

        const fetchEvent = async () => {

            try {
                const data = await apiRequest(`/events/coordinator/events/${id}`)
                setEvent(data.event)
            } catch (error) {
                console.log("Error fetching event:", error)
                alert(error.message)
            } finally {
                setLoading(false)
            }
        }

        fetchEvent()

    }, [id])

    if (loading) {
        return <h2>Loading event...</h2>
    }

    if (!event) {
        return <h2>Event not found</h2>
    }

    return (
        <div>

            <NavBar />
            
            <h1>{event.title}</h1>

            <p>Venue: {event.venue}</p>
            <p>Date: {event.date}</p>

        </div>
    )
}
