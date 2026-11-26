import express from "express";
import { getVoiceNote, updateVoiceNote, addVoiceNote } from "../controllers/getVoiceNote.js";
import { protectRoute } from "../middleware/protectRoute.js";
import { songUpload } from "../middleware/mutler.js";

const router = express.Router();

// Debug middleware
router.use((req, res, next) => {
    console.log('Incoming request debug info:');
    console.log('URL:', req.url);
    console.log('Method:', req.method);
    console.log('Content-Type:', req.headers['content-type']);
    console.log('Body fields:', Object.keys(req.body));
    console.log('Authorization:', req.headers['authorization'] ? 'Present' : 'Missing');
    next();
});

// Add voice note to a song (protected route)
router.post("/:songId/addVoice", protectRoute, (req, res, next) => {
    songUpload.single("voiceNote")(req, res, (err) => {
        if (err && err.code !== 'LIMIT_UNEXPECTED_FILE') {
            console.error('Multer Error:', {
                message: err.message,
                field: err.field,
                code: err.code
            });
            return res.status(400).json({ 
                error: err.message,
                details: `Expected field: voiceNote, Received fields: ${Object.keys(req.body).join(', ')}`
            });
        }
        next();
    });
}, addVoiceNote);

// Handle both POST and PUT for updating voice notes
router
    .route("/comment/:commentId/voiceNote")
    .post(protectRoute, songUpload.single("voiceNote"), (req, res, next) => {
        console.log('Processing voice note update via POST');
        if (!req.file) {
            return res.status(400).json({ error: "No voice note file provided" });
        }
        next();
    }, updateVoiceNote)
    .put(protectRoute, songUpload.single("voiceNote"), (req, res, next) => {
        console.log('Processing voice note update via PUT');
        if (!req.file) {
            return res.status(400).json({ error: "No voice note file provided" });
        }
        next();
    }, updateVoiceNote);

// Get a voice note (protected route)
router.get("/voiceNote/:voiceNoteId", protectRoute, getVoiceNote);

export default router;