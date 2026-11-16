import React, { useState } from 'react'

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
    <div>
      
      <form onSubmit={handleSubmit}>

        <label>
            Username
            <input type="text" name='username' onChange={HandleChange}/>
        </label>
        <label>
            email
            <input type="text" name='email' onChange={HandleChange}/>
        </label>
        <label>
            password
            <input type="text" name='password' onChange={HandleChange}/>
        </label>
        <button type='submit'>Submit</button>
      </form>
    </div>
  )
}
