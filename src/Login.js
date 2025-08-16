import { Link,useNavigate } from "react-router-dom";
import "./Login.css"
import { useState } from "react";
import { auth } from "./firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
export default function Login(){
    const [email,setemail]=useState("")
    const [password,setpassword]=useState("")
    const [error,seterror]=useState("")
    const navigate=useNavigate()

    function handlelogin(e){
        e.preventDefault();
        signInWithEmailAndPassword(auth,email,password).then(()=>{
            navigate("/dashboard")
            
        }).catch((err)=>{
            seterror(err.message)
        })

    }
    return(
        <center>

            <div className="container">
                <h1>Login</h1><br />
                
            
                <form onSubmit={handlelogin}>
                <input type="email" placeholder="enter your email" value={email} onChange={(e)=>{
                    setemail(e.target.value)
                }}/><br /><br />
                <input type="password" placeholder="enter your password" value={password} onChange={(e)=>{
                    setpassword(e.target.value)
                }}/><br /><br />
                <button type="submit">Login</button><br />
                {error&&<p>{error}</p>}<br/>
                <Link to="/signup">signup</Link>
            </form>
           </div>
        </center>
    )
}