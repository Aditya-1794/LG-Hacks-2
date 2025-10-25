import React from 'react'
import { Link } from 'react-router-dom'

import './menubar.css'

import Logo from "../assets/images/Mastermind_logo.png"

function Menubar() {
  return (
    <div className='menubarContainer'>
      <div className='leftNav'>
        <Link to="/"><img src={Logo} alt="Home" className="logoImage" /></Link>
      </div>

      <ul className='nav'>
        <li><Link to="/">Home</Link></li>
        <li><Link to="/chatselect">Chat</Link></li>
        <li><Link to="/dashboard">Dashboard</Link></li>
      </ul>

      <div className='login'>
        <Link to="/signin">Login</Link>
      </div>
    </div>
  )
}

export default Menubar