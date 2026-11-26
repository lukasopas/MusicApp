import React, { useState } from 'react';

function CommentForm({ onSubmit, disabled }) {
  const [content, setContent] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!content.trim()) return;
    onSubmit(content.trim());
    setContent('');
  };

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
        <input value={content} onChange={(event) => setContent(event.target.value)} placeholder={disabled ? 'Log in to comment' : 'Write a comment...'} disabled={disabled} />
        <button type="submit" disabled={disabled}>Send</button>
      </form>
  );
}

export default CommentForm;