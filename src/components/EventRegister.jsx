import React ,{useState} from 'react'
const token = localStorage.getItem("accesstoken");


export default function EventRegister() {

    const  [formData , setFormData ] = useState({
        title:"",
        venue:"",
        date:""
    });


    const HandleChange = (e) =>{
        setFormData({
            ...formData,
            [e.target.name]:e.target.value
        })
    }

    const handleSubmit = async (e) =>{
        e.preventDefault();

        

        const response = await fetch("http://localhost:4400/home/api/coordinator/events/add",{
            method:"POST",
            headers:{
              "Content-type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body:JSON.stringify(formData)
          }
        )


        alert("Form Submitted Sucessfully")
        console.log(formData);
        console.log(typeof(formData.date));
        
        
    }


  return (
    <div>
      <form onSubmit={handleSubmit}>
        <label>
          Event Title
          <input type="text" name='title' onChange={HandleChange}/>
        </label>
        <label>
          Venue
          <input type="text" name='venue' onChange={HandleChange}/>
        </label>
        <label>
          Date
          <input type="date" name='date' onChange={HandleChange}/>
        </label>
        <button type='submit'>submit</button>
      </form>
        
      
    </div>
  )
}
