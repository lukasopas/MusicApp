import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Profile() {
  const { username } = useParams();
  const navigate = useNavigate();
  const [viewer, setViewer] = useState(null);
  const [profile, setProfile] = useState(null);
  const [likedSongs, setLikedSongs] = useState([]);
  const [error, setError] = useState('');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [viewerResponse, profileResponse, songsResponse] = await Promise.all([
          fetch(`${API_URL}/api/auth/me`, { credentials: 'include' }),
          fetch(`${API_URL}/api/users/profile/${username}`, { credentials: 'include' }),
          fetch(`${API_URL}/api/songs`),
        ]);

        if (!viewerResponse.ok || !profileResponse.ok || !songsResponse.ok) {
          throw new Error('Profile could not be loaded');
        }

        const [viewerData, profileData, songs] = await Promise.all([
          viewerResponse.json(),
          profileResponse.json(),
          songsResponse.json(),
        ]);

        setViewer(viewerData);
        setProfile(profileData);
        setFollowerCount(profileData.followers?.length || 0);
        setIsFollowing(viewerData.following?.some((id) => id.toString() === profileData._id));
        setLikedSongs(songs.filter((song) => song.likes?.some((id) => id.toString() === profileData._id)));
      } catch (requestError) {
        setError(requestError.message);
      }
    };

    loadProfile();
  }, [username]);

  const handleFollow = async () => {
    if (!profile || !viewer || profile._id === viewer._id || isSubmitting) return;
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/users/follow/${profile._id}`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Follow action failed');
      setIsFollowing((current) => !current);
      setFollowerCount(data.followersCount ?? followerCount);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' });
    navigate('/');
  };

  if (error) return <div className="profile-page"><Navbar user={viewer} onLogout={handleLogout} /><p className="profile-status">{error}</p></div>;
  if (!profile) return <div className="profile-page"><Navbar user={viewer} onLogout={handleLogout} /><p className="profile-status">Loading profile...</p></div>;

  const isOwnProfile = viewer?._id === profile._id;

  return (
    <div className="profile-page">
      <Navbar user={viewer} onLogout={handleLogout} onLoginClick={() => navigate('/')} onPostClick={() => navigate('/')} />
      <main className="profile-content">
        <header className="profile-header">
          <p className="profile-eyebrow">Profile</p>
          <h1>{profile.fullName || profile.username}</h1>
          <p className="profile-username">@{profile.username}</p>
          {profile.bio && <p className="profile-bio">{profile.bio}</p>}
          <div className="profile-stats">
            <span><strong>{followerCount}</strong> followers</span>
            <span><strong>{profile.following?.length || 0}</strong> following</span>
            <span><strong>{likedSongs.length}</strong> liked songs</span>
          </div>
          {!isOwnProfile && <button type="button" className="profile-follow-button" onClick={handleFollow} disabled={isSubmitting}>
            {isFollowing ? 'Unfollow' : 'Follow'}
          </button>}
        </header>

        <section className="liked-songs">
          <div className="section-heading">
            <h2>Liked songs</h2>
            <span>{likedSongs.length}</span>
          </div>
          {likedSongs.length === 0 ? <p className="profile-status">No liked songs yet.</p> : (
            <div className="liked-song-list">
              {likedSongs.map((song) => <Link key={song._id} className="liked-song" to="/">
                <span><strong>{song.title}</strong><small>{song.artist}</small></span>
                <span>{song.genre || 'Music'}</span>
              </Link>)}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Profile;