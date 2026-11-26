import fs from "fs";
import path from "path";
import {gfsBucket} from "../db/gridFS.js";
import Comment from "../models/comment.model.js";
import Song from "../models/song.model.js";
import { uploadToGridFS } from "../utils/gridFSUtils.js";
import mongoose from "mongoose";

export const addComment = async (req, res) => {
    console.log("Incoming request headers:", req.headers);
    console.log("Incoming request body:", req.body);
    console.log("Incoming request files:", req.files);
    console.log("Incoming request file:", req.file);
    const { songId } = req.params;
    const { content } = req.body;
    if (!content && !req.file) {
        return res.status(400).json({ error: "Content or voice note must be provided" });
    }
    try {
        let voiceNoteId = null;

        // Check if a voice note is uploaded
        if (req.file) {
            const filePath = path.join(req.uploadPath, req.file.filename);

            // Upload the file to GridFS
            voiceNoteId = await uploadToGridFS(filePath, req.file.filename, req.file.mimetype);

            // Delete the temporary file
            await fs.promises.unlink(filePath);
        }

        // Create the new comment
        const newComment = new Comment({
            song: songId,
            user: req.user._id,
            content: content || null, 
            voiceNote: voiceNoteId,
        });

        await newComment.save();
        await Song.findByIdAndUpdate(songId, { $inc: { comments: 1 } });

        res.status(201).json(newComment);
    } catch (error) {
        console.log("Error in addComment controller:", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};





export const getComments = async (req, res) => {
    const { songId } = req.params;

    try {
        const comments = await Comment.find({ song: songId })
            .populate("user", "username profileImg")
            .sort({ createdAt: -1 });

        res.status(200).json(comments);
    } catch (error) {
        console.log("Error in getComments controller", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

export const deleteComment = async (req, res) => {
    const { commentId } = req.params;

    try {
        // Find the comment
        const comment = await Comment.findById(commentId);
        
        if (!comment) {
            return res.status(404).json({ error: "Comment not found" });
        }

        // Find the song to check uploader permissions
        const song = await Song.findById(comment.song);
        if (!song) {
            return res.status(404).json({ error: "Associated song not found" });
        }

        // Check if user is either comment author or song uploader
        const isCommentAuthor = comment.user.toString() === req.user._id.toString();
        const isSongUploader = song.upLoader.toString() === req.user._id.toString();

        if (!isCommentAuthor && !isSongUploader) {
            return res.status(403).json({ 
                error: "Not authorized. Only comment author or song uploader can delete this comment" 
            });
        }

        // Delete voice note from GridFS if it exists
        if (comment.voiceNote) {
            try {
                await gfsBucket.delete(new mongoose.Types.ObjectId(comment.voiceNote));
                console.log(`Deleted voice note: ${comment.voiceNote}`);
            } catch (error) {
                console.error(`Error deleting voice note: ${error.message}`);
            }
        }

        // Delete the comment
        await comment.deleteOne();

        // Decrement the song's comment count
        await Song.findByIdAndUpdate(comment.song, { $inc: { comments: -1 } });

        res.status(200).json({ 
            message: "Comment deleted successfully",
            deletedBy: isCommentAuthor ? "comment_author" : "song_uploader"
        });

    } catch (error) {
        console.error("Error in deleteComment controller:", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};