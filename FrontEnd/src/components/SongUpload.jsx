import React, { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function SongUpload({ onClose, onUploaded }) {
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    album: '',
    genre: '',
  });
  const [songFile, setSongFile] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!songFile) {
      setError('Choose an MP3 or WAV file first.');
      return;
    }

    const body = new FormData();
    Object.entries(formData).forEach(([key, value]) => body.append(key, value));
    body.append('songFile', songFile);

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/songs`, {
        method: 'POST',
        credentials: 'include',
        body,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Song upload failed');
      }

      onUploaded?.(data);
      onClose?.();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="simple-modal">
      <button type="button" className="btn-close" onClick={onClose}>
        X
      </button>
      <h2>Post a song</h2>
      <form onSubmit={handleSubmit}>
        <input name="title" placeholder="Title" value={formData.title} onChange={handleChange} required />
        <input name="artist" placeholder="Artist" value={formData.artist} onChange={handleChange}/>
        <input name="album" placeholder="Album" value={formData.album} onChange={handleChange}/>
        <input name="genre" placeholder="Genre" value={formData.genre} onChange={handleChange} />
        <input type="file" accept="audio/mpeg,audio/wav" onChange={(event) => setSongFile(event.target.files[0] || null)} required />
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Uploading...' : 'Post song'}
        </button>
      </form>
    </div>
  );
}

export default SongUpload;
