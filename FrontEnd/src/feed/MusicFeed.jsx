import React, { useEffect, useState } from 'react';
import MusicPost from '../feed/MusicPost';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function MainFeed({ user, refreshKey }) {
  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSongs = async () => {
      try {
        const response = await fetch(`${API_URL}/api/songs`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Songs could not be loaded');
        }

        setTracks(data);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadSongs();
  }, [refreshKey]);

  if (isLoading) {
    return <div className="music-feed-status">Loading songs...</div>;
  }

  if (error) {
    return <div className="music-feed-status">{error}</div>;
  }

  return (
    <div className="music-feed">
      {tracks.map((track) => (
        <MusicPost
          key={track._id}
          user={user}
          track={{
            ...track,
            audioUrl: `${API_URL}/api/songs/file/${track.file}`,
          }}
        />
      ))}
    </div>
  );
}

export default MainFeed;