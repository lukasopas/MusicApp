import React, { useState } from 'react';
import CommentForm from './CommentForm';
import CommentsList from './CommentsList';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function CommentDrawer({ isOpen, onClose, songId, isLoggedIn }) {
  const [comments, setComments] = useState([]);
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (!isOpen) return;

    fetch(`${API_URL}/api/comments/${songId}/comments`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Comments could not be loaded');
        setComments(data);
      })
      .catch((requestError) => setError(requestError.message));
  }, [isOpen, songId]);

  const handleAddComment = async (content) => {
    setError('');
    const response = await fetch(`${API_URL}/api/comments/${songId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ content }),
    });
    const data = await response.json();

    if (!response.ok) {
      setError(data.error || 'Comment could not be added');
      return;
    }

    setComments((current) => [data, ...current]);
  };

  if (!isOpen) return null;

  return (
    <div className="post-comments-section">
      <div className="comments-header">
          <button type="button" onClick={onClose}>Close</button>
        <h3>Comments ({comments.length})</h3>
      </div>
      {error && <p role="alert">{error}</p>}
      <CommentsList comments={comments} isLoggedIn={isLoggedIn} />
      {!isLoggedIn && <p>Log in to write a comment.</p>}
      <CommentForm onSubmit={handleAddComment} disabled={!isLoggedIn} />
    </div>
  );
}

export default CommentDrawer;