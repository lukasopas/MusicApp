import Comment from "../models/comment.model.js";
export const likeComment = async (req, res) => {
    const { commentId } = req.params;

    try {
        const comment = await Comment.findById(commentId);

        if (!comment) {
            return res.status(404).json({ error: "Comment not found" });
        }

        // Ensure `likes` is always an array
        comment.likes = comment.likes || [];

        // Check if the user has already liked the comment
        const hasLiked = comment.likes.some(
            (userId) => userId.toString() === req.user._id.toString()
        );

        if (hasLiked) {
            // Unlike the comment
            comment.likes = comment.likes.filter(
                (userId) => userId.toString() !== req.user._id.toString()
            );
            comment.likeCount = Math.max(0, comment.likeCount - 1);
        } else {
            // Like the comment
            comment.likes.push(req.user._id);
            comment.likeCount += 1;
        }

        await comment.save();

        res.status(200).json({
            message: hasLiked ? "Comment unliked" : "Comment liked",
            likeCount: comment.likeCount,
        });
    } catch (error) {
        console.log("Error in likeComment controller:", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};