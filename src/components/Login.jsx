import React, {useState} from 'react'
const URI = import.meta.env.URI

import './Login.css'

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

    const handleSubmit = async (e) =>{
        e.preventDefault();

        
        try{
            const response = await fetch("http://localhost:4400/login",{
                method:"POST",
                headers:{
                "Content-type": "application/json",

                },
                body:JSON.stringify(formData)
            }
            )

            console.log(formData);
        }
        catch(error){
            console.error("Error:",error.message)
        }
      
    }

  return (
    <div className='main'>

        <div className='box'>
            {/* <img src="src/assets/poster-de-evento-1-3660338596.png" alt="EVENTO IMAGE" /> */}
            <form onSubmit={handleSubmit} className='login_form'>

                <h2 className='title'>EVENTO</h2>

                <label>
                    Email
                    <input type="text" name='email' onChange={HandleChange}/>
                </label>

                <label>
                    Password
                    <input type="text" name='password' onChange={HandleChange}/>
                </label>

                <button type='submit'>LOGIN</button>

            </form>
        </div>
      
    </div>
  )
}


    

