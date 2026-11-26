import React, { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Like({ songId, initialLikeCount = 0, isLoggedIn, onLoginRequired }) {
	const [isLiked, setIsLiked] = useState(false);
	const [likeCount, setLikeCount] = useState(initialLikeCount);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleLike = async () => {
		if (!isLoggedIn) {
			onLoginRequired?.();
			return;
		}

		if (isSubmitting) return;
		setIsSubmitting(true);

		try {
			const response = await fetch(`${API_URL}/api/likes/${songId}/reaction`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				credentials: 'include',
				body: JSON.stringify({ type: 'like' }),
			});
			const data = await response.json();

			if (!response.ok) throw new Error(data.error || 'Like failed');

			setLikeCount(data.likeCount);
			setIsLiked((current) => !current);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<button type="button" onClick={handleLike} disabled={isSubmitting}>
			{isLiked ? 'Unlike' : 'Like'} ({likeCount})
		</button>
	);
}

export default Like;
