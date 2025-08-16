import { Link,useNavigate } from "react-router-dom";
import "./Signup.css"
import { useState } from "react";
import { auth } from "./firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
export default function Signup(){
    const [email,setemail]=useState("")
       const [password,setpassword]=useState("")
       const [error,seterror]=useState("")
       const navigate=useNavigate()
       function handlesignup(e){
               e.preventDefault();
               createUserWithEmailAndPassword(auth,email,password).then(()=>{
                   navigate("/login")
                   
               }).catch((err)=>{
                   seterror(err.message)
               })
       
           }
    return(
        <center>

            <div className="container">
                <h1>Signup</h1><br />
                
            
                <form onSubmit={handlesignup}>
                <input type="email" placeholder="enter your email" value={email} onChange={(e)=>{
                    setemail(e.target.value)
                }}/><br /><br /><br />
                <input type="password" placeholder="enter your password" value={password} onChange={(e)=>{
                    setpassword(e.target.value)
                }}/><br /><br /><br />
                <button type="submit">Register</button><br /><br />
                
            </form>
           </div>
        </center>
    )
}