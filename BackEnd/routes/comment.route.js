import express from 'express';
import { protectRoute } from '../middleware/protectRoute.js';
import { addComment, getComments, deleteComment} from '../controllers/comment.controller.js';
import { likeComment } from '../controllers/likeComment.controller.js';
import { songUpload } from "../middleware/mutler.js"; // Now uploads directly to GridFS


const router = express.Router();

// Add a comment with optional voice note
router.post("/:songId/comments", protectRoute, songUpload.single("file"), addComment);

// Get all comments for a song
router.get("/:songId/comments", getComments);

// Like or unlike a comment
router.post("/:commentId/like", protectRoute, likeComment);

router.delete("/:commentId", protectRoute, deleteComment);

export default router;
