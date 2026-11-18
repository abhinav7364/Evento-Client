
import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

export default function EventDetails() {

    // Get event ID from URL
    const { id } = useParams()

    const [event, setEvent] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {

        const fetchEvent = async () => {

            try {

                const token = localStorage.getItem("accesstoken")

                const response = await fetch(
                    `http://localhost:4400/home/api/coordinator/events/${id}`,
                    {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    }
                )

                const data = await response.json()

                if (response.ok) {
                    setEvent(data.event)
                } else {
                    alert(data.message)
                }

            } catch (error) {
                console.log("Error fetching event:", error)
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
