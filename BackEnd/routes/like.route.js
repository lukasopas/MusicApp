import express from 'express';
import { protectRoute } from '../middleware/protectRoute.js';
import { handleSongReaction} from '../controllers/like.controller.js';

const router = express.Router();

router.post("/:songId/reaction", protectRoute, handleSongReaction); // Like or unlike a song

export default router;