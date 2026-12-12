import React, { useState } from 'react'

import './CoordinatorRegister.css'

export default function CoordinatorRegister() {

    const  [formData , setFormData ] = useState({
        username:"",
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
            const response = await fetch("http://localhost:4400/coordinator/register",{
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

        <h3>Register Here</h3>
      
        <form onSubmit={handleSubmit}>
            <label>
                Username
                <input type="text" name='username' onChange={HandleChange}/>
            </label>
            <label>
                Email
                <input type="text" name='email' onChange={HandleChange}/>
            </label>
            <label>
                Password
                <input type="text" name='password' onChange={HandleChange}/>
            </label>
            <button type='submit' className='coord_reg_btn'>Register</button>
        </form>

      
    </div>
  )
}
