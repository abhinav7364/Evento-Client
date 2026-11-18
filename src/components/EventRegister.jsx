
import React, { useState } from 'react';
import NavBar from './NavBar';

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
            const response = await fetch(
                "http://localhost:4400/home/api/coordinator/events/add",
                {
                    method: "POST",
                    headers: {
                        "Content-type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (response.ok) {
                alert("Event created successfully!");

                console.log("Created Event:", data.Event);

                // Clear form after successful submission
                setFormData({
                    title: "",
                    venue: "",
                    date: ""
                });

            } else {
                alert(data.message);
            }

        } catch (error) {
            console.error("Error:", error);
            alert("Something went wrong");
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
