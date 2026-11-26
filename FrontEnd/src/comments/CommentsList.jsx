import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function CommentsList({ comments, isLoggedIn, onLoginRequired }) {
  const [likeCounts, setLikeCounts] = useState({});

  useEffect(() => {
    setLikeCounts(
      Object.fromEntries(comments.map((comment) => [comment._id, comment.likeCount || 0]))
    );
  }, [comments]);

  const handleLike = async (commentId) => {
    if (!isLoggedIn) {
      onLoginRequired?.();
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/comments/${commentId}/like`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await response.json();

      if (!response.ok) return;

      setLikeCounts((current) => ({
        ...current,
        [commentId]: data.likeCount,
      }));
    } catch {
      // Keep the current count when the request fails.
    }
  };

  return (
    <div className="comments-list">
      {comments.length === 0 && <p>No comments yet.</p>}
      {comments.map((comment) => (
        <div className="comment-item" key={comment._id}>
           <div className="comment-text">
          <strong className="comment-author">
              {comment.user?.username ? (
                <Link
                  to={`/profile/${comment.user.username}`}
                  className="comment-author-link"
                >
                  {comment.user.username}
                </Link>
              ) : (
                'User'
              )}
            </strong>
          <p>{comment.content}</p>
           </div>
          <button type="button" className="comment-like-btn" onClick={() => handleLike(comment._id)}>
            Like ({likeCounts[comment._id] || 0})
          </button>
        </div>
      ))}
    </div>
  );
}

export default CommentsList;