import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './menubar.css';
import logo from '../assets/images/mastermindfinallogo.png';
import { supabase } from "../utils/supabase";

function Menubar() {
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Track scroll for styling
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 0);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Check current user session
  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
    };

    getSession();

    // Listen for auth changes (login/logout)
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Handle logout
  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/'); // redirect after sign out
  };

  return (
    <div className={`menubarContainer ${scrolled ? 'scrolled' : ''}`}>
      <div className='leftNav'>
        <Link to="/">
          <img src={logo} alt="Home" className="logoImage" />
        </Link>
      </div>

      <ul className='nav'>
        <li><Link to="/">Home</Link></li>
        <li><Link to="/chatselect">Chats</Link></li>
        <li><Link to="/dashboard">Dashboard</Link></li>
      </ul>

      <div className='login'>
        {user ? (
          <button onClick={handleSignOut} className="signout-btn">
            Sign Out
          </button>
        ) : (
          <Link to="/signin">Sign In</Link>
        )}
      </div>
    </div>
  );
}

export default Menubar;
