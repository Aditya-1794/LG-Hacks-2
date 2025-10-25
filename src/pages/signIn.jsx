import React, { useState } from 'react';
import { supabase } from '../utils/supabase';

import { Link, NavLink, useNavigate } from 'react-router-dom';

import './signIn.css'

import signInImage from '../assets/images/signup-image-banner.png'

function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);

  const navigate = useNavigate();

  // Sign-up function
  const handleSignUp = async () => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      console.error('Error signing up:', error.message);
      return;
    }

    const user = data?.user;
    if (!user) return;

    setUser(user);
    console.log('User signed up:', user);

    // Insert into volunteers table
    const { data: insertedData, error: insertError } = await supabase
      .from('volunteers')
      .insert([{ email: user.email }]);

    console.log('Insert response:', { insertedData, insertError });

    if (insertError) console.error('Insert failed:', insertError.message);
    else console.log('Inserted into volunteers:', insertedData);

    navigate('/');
  };




  const handleLogin = async () => {

    // 1. Destructure 'data' and 'error', not 'user' and 'error'
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    console.log('Login Response:', { data, error }); // Log the full data object

    if (error) {
      console.error('Error logging in:', error.message);
    } else {
      const user = data.user; 
      console.log('User logged in:', user); 
      setUser(user);
      navigate('/') 
    }
  };





  // Log-out function
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    console.log('User logged out');
  };

  return (
    <div className='signUpBody'>
      <div className='leftHalf'>
        <img className='signinBanner' src={signInImage}></img>
      </div>
      <div className='rightHalf'>
      {!user ? (
        <div>
          <h2>Login / Sign-Up</h2>
          <h4>Enter your email and password below</h4>
          <input
            className='primaryInput'
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className='primaryInput'
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className='primaryButton' onClick={handleSignUp}>Sign Up</button>
          <button className='primaryButton' onClick={handleLogin}>Log In</button>
        </div>
      ) : (
        <div>
          <h2>Welcome, {user.email}</h2>
          <button onClick={handleLogout}>Log Out</button>
        </div>
      )}
    </div>
    </div>
  );
}

export default SignIn;
