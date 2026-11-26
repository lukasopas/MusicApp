import User from "../models/user.model.js";
import path from "path";
import fs from "fs";
import { uploadToGridFS } from "../utils/gridFSUtils.js";
import { gfsBucket } from "../db/gridFS.js";
import mongoose from "mongoose";

export const getUserProfile = async (req, res) => {
    const {username} =req.params;

    try {
        const user = await User.findOne({username}).select("-password");
        if(!user) return res.status(404).json({error: "User not found"});
        res.status(200).json(user);
    } catch (error) {
        res.satutus(500).json({error:error.message});
        console.log("Error in getUserProfile: ", error.message);
        res.status(500).json({error:error.message});
    }
}

export const followUnfollowUser = async (req, res) => {
    try {
        const {id} = req.params;
        const userToModify = await User.findById(id);
        const currentUser = await User.findById(req.user._id);

        if(id === req.user._id.toString()) {   
            return res.status(400).json({error: "You can't follow/unfollow yourself"});
        }

        if(!userToModify || !currentUser) {
            return res.status(404).json({error: "User not found"});
        }

        const isFollowing = currentUser.following.includes(id);

        if(isFollowing) {
            // Unfollow
            await User.findByIdAndUpdate(id, { $pull: {followers: req.user._id} });
            await User.findByIdAndUpdate(req.user._id, { $pull: {following: id} });

            res.status(200).json({
                message: "User unfollowed successfully",
                following: currentUser.following.filter(fId => fId.toString() !== id),
                followersCount: userToModify.followers.length - 1
            });
        } else {
            // Follow
            await User.findByIdAndUpdate(id, { $push: {followers: req.user._id} });
            await User.findByIdAndUpdate(req.user._id, { $push: {following: id} });

            res.status(200).json({
                message: "User followed successfully",
                following: [...currentUser.following, id],
                followersCount: userToModify.followers.length + 1
            });
        }   
    } catch (error) {
        console.log("Error in followUnfollowUser:", error.message);
        res.status(500).json({error: "Internal server error"});
    }
}
export const uploadProfileImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No image file provided" });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Delete old profile image if it exists
        if (user.profileImg) {
            try {
                await gfsBucket.delete(new mongoose.Types.ObjectId(user.profileImg));
            } catch (error) {
                console.error("Error deleting old profile image:", error);
            }
        }

        // Upload new image to GridFS
        const filePath = path.join(req.uploadPath, req.file.filename);
        const fileId = await uploadToGridFS(filePath, req.file.filename, req.file.mimetype);

        // Update user's profile image
        user.profileImg = fileId;
        await user.save();

        // Clean up temporary file
        await fs.promises.unlink(filePath);

        res.status(200).json({
            message: "Profile image updated successfully",
            profileImg: fileId
        });
    } catch (error) {
        console.error("Error in uploadProfileImage:", error);
        res.status(500).json({ error: "Error uploading profile image" });
    }
};


export const getProfileImage = async (req, res) => {
    const { imageId } = req.params;

    try {
        if (!mongoose.Types.ObjectId.isValid(imageId)) {
            return res.status(400).json({ error: "Invalid image ID format" });
        }

        const file = await gfsBucket.find({ _id: new mongoose.Types.ObjectId(imageId) }).toArray();
        if (!file || file.length === 0) {
            return res.status(404).json({ error: "Image not found" });
        }

        res.set('Content-Type', file[0].contentType);
        const downloadStream = gfsBucket.openDownloadStream(new mongoose.Types.ObjectId(imageId));
        downloadStream.pipe(res);

    } catch (error) {
        console.error("Error in getProfileImage:", error);
        res.status(500).json({ error: "Error fetching profile image" });
    }
}

export const updateUserBio = async (req, res) => {
    try {
        const { bio } = req.body;
        
        
        if (bio === undefined || typeof bio !== 'string') {
            return res.status(400).json({ error: "Bio must be a string" });
        }

        const userToUpdate = await User.findById(req.user._id);
        if (!userToUpdate) {
            return res.status(404).json({ error: "User not found" });
        }

        userToUpdate.bio = bio;
        await userToUpdate.save();

        res.status(200).json({
            message: "Bio updated successfully",
            bio: userToUpdate.bio
        });

    } catch (error) {
        console.error("Error in updateUserBio:", error.message);
        res.status(500).json({ error: "Error updating bio" });
    }
};