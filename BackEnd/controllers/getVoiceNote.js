import { gfsBucket } from "../db/gridFS.js";
import { uploadToGridFS } from "../utils/gridFSUtils.js";
import path from "path";
import fs from "fs";
import mongoose from "mongoose";
import Comment from "../models/comment.model.js";
import Song from "../models/song.model.js";

export const addVoiceNote = async (req, res) => {
    const { songId } = req.params;

    try {
        // Find the song
        const song = await Song.findById(songId);
        if (!song) {
            return res.status(404).json({ error: "Song not found" });
        }

        let voiceNoteId = null;

        // If a file was uploaded, process it
        if (req.file) {
            // Use the full path from Multer
            const filePath = path.join(req.uploadPath, req.file.filename);
            console.log('Processing file:', filePath);
            
            voiceNoteId = await uploadToGridFS(filePath, req.file.filename, req.file.mimetype);
            console.log('Uploaded to GridFS with ID:', voiceNoteId);
            
            // Delete the temporary file
            await fs.promises.unlink(filePath);
            console.log('Temporary file deleted');
        }

        // Check if there's either content or a voice note
        if (!req.body.content && !voiceNoteId) {
            return res.status(400).json({ error: "Either content or voice note is required" });
        }

        // Create a new comment
        const newComment = new Comment({
            song: songId,
            user: req.user._id,
            voiceNote: voiceNoteId,
            content: req.body.content || null
        });

        await newComment.save();
        await Song.findByIdAndUpdate(songId, { $inc: { comments: 1 } });

        res.status(201).json({ 
            message: "Comment added successfully", 
            comment: newComment
        });
    } catch (error) {
        console.error("Error in addVoiceNote controller:", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};


export const getVoiceNote = async (req, res) => {
    const { voiceNoteId } = req.params;

    try {
        // Validate voice note ID format
        if (!mongoose.Types.ObjectId.isValid(voiceNoteId)) {
            return res.status(400).json({ error: "Invalid voice note ID format" });
        }

        console.log(`Fetching voice note with ID: ${voiceNoteId}`);
        
        // Check GridFS bucket initialization
        if (!gfsBucket) {
            console.error("gfsBucket is not initialized");
            return res.status(500).json({ error: "GridFSBucket is not initialized" });
        }

        // Check if the file exists in GridFS before trying to download
        const file = await gfsBucket.find({ _id: new mongoose.Types.ObjectId(voiceNoteId) }).toArray();
        if (!file || file.length === 0) {
            console.log(`No voice note found with ID: ${voiceNoteId}`);
            return res.status(404).json({ error: "Voice note not found" });
        }

        // Open a download stream from GridFS
        const downloadStream = gfsBucket.openDownloadStream(new mongoose.Types.ObjectId(voiceNoteId));

        // Handle errors during the download
        downloadStream.on("error", (err) => {
            console.error("Error downloading voice note:", err.message);
            if (!res.headersSent) {
                res.status(500).json({ error: "Error streaming voice note" });
            }
        });

        // Set headers for audio streaming
        res.set({
            "Content-Type": "audio/mpeg",
            "Accept-Ranges": "bytes",
            "Cache-Control": "no-cache"
        });

        // Pipe the stream to response
        downloadStream.pipe(res);
    } catch (error) {
        console.log("Error in getVoiceNote controller:", error.message);
        if (!res.headersSent) {
            res.status(500).json({ error: "Internal Server Error" });
        }
    }
};

export const updateVoiceNote = async (req, res) => {
    const { commentId } = req.params;

    try {
        // Check if the file was uploaded
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        // Find the comment
        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).json({ error: "Comment not found" });
        }

        // Delete the old voice note from GridFS if it exists
        if (comment.voiceNote) {
            await gfsBucket.delete(new mongoose.Types.ObjectId(comment.voiceNote));
            console.log(`Deleted old voice note with ID: ${comment.voiceNote}`);
        }

        // Upload the new voice note to GridFS using the full path from Multer
        const filePath = path.join(req.uploadPath, req.file.filename);
        console.log('Processing file:', filePath);
        
        const newVoiceNoteId = await uploadToGridFS(filePath, req.file.filename, req.file.mimetype);
        console.log('Uploaded to GridFS with ID:', newVoiceNoteId);

        // Delete the temporary file
        await fs.promises.unlink(filePath);
        console.log('Temporary file deleted');

        // Update the comment with the new voice note ID
        comment.voiceNote = newVoiceNoteId;
        await comment.save();

        res.status(200).json({ message: "Voice note updated successfully", comment });
    } catch (error) {
        console.error("Error in updateVoiceNote controller:", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};