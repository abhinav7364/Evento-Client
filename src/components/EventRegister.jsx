
import React, { useState } from 'react';
import NavBar from './NavBar';
import { apiRequest } from '../services/api';

export default function EventRegister() {

    const [formData, setFormData] = useState({
        title: "",
        venue: "",
        date: ""
    });

    const HandleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Get access token
        const token = localStorage.getItem("accesstoken");

        if (!token) {
            alert("Please login first");
            return;
        }

        try {
            const data = await apiRequest(
                "/events/coordinator/events/add",
                {
                    method: "POST",
                    body: JSON.stringify(formData)
                }
            );

            alert("Event created successfully!");
            console.log("Created Event:", data.Event);

            // Clear form after successful submission
            setFormData({
                title: "",
                venue: "",
                date: ""
            });

        } catch (error) {
            console.error("Error:", error);
            alert(error.message || "Something went wrong");
        }
    };

    return (
        <div>

            <NavBar />
            
            <form onSubmit={handleSubmit}>

                <label>
                    Event Title
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={HandleChange}
                        required
                    />
                </label>

                <label>
                    Venue
                    <input
                        type="text"
                        name="venue"
                        value={formData.venue}
                        onChange={HandleChange}
                        required
                    />
                </label>

                <label>
                    Date
                    <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={HandleChange}
                        required
                    />
                </label>

                <button type="submit">Submit</button>

            </form>
        </div>
    );
}
