import express from "express";
import { CreateSong, deleteSong, getSongs, streamSong } from "../controllers/song.controller.js";
import { protectRoute } from "../middleware/protectRoute.js";
import { songUpload } from "../middleware/mutler.js";

const router = express.Router();

router.get("/", getSongs);
router.get("/file/:fileId", streamSong);
router.post("/", protectRoute, songUpload.single("songFile"), CreateSong);
router.delete("/:songId", protectRoute, deleteSong);

export default router;