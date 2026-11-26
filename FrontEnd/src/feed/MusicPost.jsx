import React, { useState } from 'react';
import CommentDrawer from '../comments/CommentDrawe';
import Like from '../Likes/Like';
import comments from '../comments/CommentsList';

function MusicPost({ track, user }) {
  const [showComments, setShowComments] = useState(false);

  return (
    <div className={`music-post ${showComments ? 'comments-open' : ''}`}>
      <div className="post-main-content">
        <div className="post-header">
          <h2 className="post-title">{track.title}</h2>
          <p className="post-artist">@{track.artist}</p>
        </div>

        <div className="post-center">
          {/* <div className="music-icon">🎵</div> */}
          <audio controls preload="metadata" src={track.audioUrl}>
            Your browser does not support audio playback.
          </audio>
        </div>

        <div className="post-footer">
          <p>{track.genre || 'Music'} · {track.duration || 0}s</p>
          <div className="interaction-buttons">
            <Like
              songId={track._id}
              initialLikeCount={track.likeCount ?? track.likes?.length ?? 0}
              isLoggedIn={Boolean(user)}
            />
            <button onClick={() => setShowComments(!showComments)}>💬 ({comments.length})</button>
            
          </div>
        </div>
      </div>

      {showComments && (
        <CommentDrawer isOpen={showComments} onClose={() => setShowComments(false)} songId={track._id} isLoggedIn={Boolean(user)} />
      )}
    </div>
  );
}

export default MusicPost;