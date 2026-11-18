import React, {useState} from 'react'
const URI = import.meta.env.URI

import './Login.css'
import { useNavigate } from 'react-router-dom';

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  User,
  Sparkles,
  Calendar,
  Ticket,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function Login() {

    const navigate = useNavigate();

    const  [formData , setFormData ] = useState({
        email:"",
        password:""
    });


    const HandleChange = (e) =>{
        setFormData({
            ...formData,
            [e.target.name]:e.target.value
        })
    }

    const handleSubmit = async (e) => {
    e.preventDefault();

    try {
        const response = await fetch("http://localhost:4400/login", {
            method: "POST",
            headers: {
                "Content-type": "application/json",
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok) {
            console.log("Login Successful");
            console.log(data);

            // Save access token
            localStorage.setItem("accesstoken", data.accesstoken);

            // Redirect to home page
            navigate("/home");
        } else {
            console.log(data.message);
            alert(data.message);
        }

    } catch (error) {
        console.error("Error:", error.message);
    }
};

    // const handleSubmit = async (e) =>{
    //     e.preventDefault();

        
    //     try{
    //         const response = await fetch("http://localhost:4400/login",{
    //             method:"POST",
    //             headers:{
    //             "Content-type": "application/json",

    //             },
    //             body:JSON.stringify(formData)
    //         }
    //         )

    //         console.log(formData);
    //     }
    //     catch(error){
    //         console.error("Error:",error.message)
    //     }
      
    // }

  return (
    <div className='main'>

        <div className='box'>
            {/* <img src="src/assets/poster-de-evento-1-3660338596.png" alt="EVENTO IMAGE" /> */}
            <form onSubmit={handleSubmit} className='login_form'>

                <h2 className='title'>EVENTO</h2>

                {/* <label>
                    Email
                    <Mail/>
                    <input type="text" name='email' placeholder='Email' onChange={HandleChange}/>
                </label> */}

                <div className='login_container'>
                    <div className='login_card'>
                        <label>
                            E-mail
                        </label>
                        <Mail/>
                    </div>
                    <input type="text" name='email' placeholder='Enter your email' onChange={HandleChange}/>
                </div>

                <div className='login_container'>
                    <div className='login_card'>
                        <label>
                            Password
                        </label>
                        <Lock/>
                    </div>
                    <input type="text" name='password' placeholder='Enter your password' onChange={HandleChange}/>
                </div>

                <div className='forgot_password'>
                    <span>forgot password</span>
                </div>

                {/* <label>
                    Password
                    <Lock/>
                    <input type="text" name='password' placeholder='Password' onChange={HandleChange}/>
                </label> */}

                <button type='submit'>LOGIN</button>

                <div>
                    <span>new account?</span><span className='sign_up'>sign up</span>
                </div>

            </form>
        </div>
      
    </div>
  )
}