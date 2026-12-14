import api from '../api'
import React,{useState,useEffect} from 'react'
import {useNavigate} from 'react-router-dom'

const Login = ()=>{
    const [email,setEmail] = useState("")
    const [password,setPassword] = useState("")
    const navigate = useNavigate()

    useEffect(()=>{
        const auth = localStorage.getItem("user")
        if(auth){
            navigate('/')
        }
    })
    
    const submitData = async ()=>{
        let result = await api('/login',
            {
                method:'POST',
                body:JSON.stringify({email,password}),
                headers: {
                    'Content-type': 'application/json'
                }
            }
        )
        result = await result.json()
        if(result.name){
            localStorage.setItem('user',JSON.stringify(result))
            navigate('/')
        }else{
            alert("Enter correct credentials")
        }
    }

    return(
        <div className='login'>
            <h1>Login</h1>
            <input type='text' className="inputBox" placeholder="Enter Email" value={email} onChange={(e)=>setEmail(e.target.value)}></input>
            <input type='password' autoComplete='current-password' className="inputBox" placeholder="Enter Password" value={password} onChange={(e)=>setPassword(e.target.value)}></input>
            <button type='button' className="buttonSubmit" onClick={submitData}>Login</button>
        </div>
    )
}

export default Login
