import React, { useState } from 'react';
// Haetaan MusicFeed-komponentti (oletetaan että teet sen src/feed/ -kansioon)
import MusicFeed from '../feed/MusicFeed';
import Navbar from '../components/Navbar';
import LoginModal from './Login';
import SongUpload from '../components/SongUpload';
import Profile from './Profile';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function MainPage() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [feedVersion, setFeedVersion] = useState(0);

  React.useEffect(() => {
    fetch(`${API_URL}/api/auth/me`, { credentials: 'include' })
      .then(async (response) => (response.ok ? response.json() : null))
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  const handlePostClick = () => {
    if (!user) {
      setIsLoginOpen(true);
      return;
    }

    setIsUploadOpen(true);
  };

  const handleLogout = async () => {
    await fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    setUser(null);
  };

  return (
    <div className="main-page">
        <Navbar
          user={user}
          onLoginClick={() => setIsLoginOpen(true)}
          onPostClick={handlePostClick}
          onLogout={handleLogout}
        />
        <div className="feed-wrapper">
          <MusicFeed user={user} refreshKey={feedVersion} />
          {isLoginOpen && (
            <LoginModal
              onClose={() => setIsLoginOpen(false)}
              onSuccess={setUser}
            />
          )}
          {isUploadOpen && (
            <SongUpload
              onClose={() => setIsUploadOpen(false)}
              onUploaded={() => setFeedVersion((version) => version + 1)}
            />
          )}
        </div>
      </div>
  );    
}

export default MainPage;