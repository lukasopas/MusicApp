import React from 'react';
import { Link } from 'react-router-dom';

function Navbar({ user, onLoginClick, onPostClick, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-applogo"> 
        <Link className ="navbar-link" to="/">Home</Link>
        {user && <Link className="navbar-link" to={`/profile/${user.username}`}>Profile</Link>}
        <button type="button" className= "navbar-link" onClick={onPostClick}>Post</button>
            </div>
      <div className="navbar-links">
        {user ? (
          <>
            {/*<span className="navbar-link">{user.username}</span>*/}
            <button type="button" onClick={onLogout} className="navbar-btn logout-btn">
              Log out
            </button>
          
          </>
        ) : (
          <button type="button" onClick={onLoginClick} className="navbar-btn login-btn">
            Log in
          </button>
        )}
        </div>
    </nav>
  );
}
export default Navbar;