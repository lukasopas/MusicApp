import Like from "../models/like.model.js";
import Song from "../models/song.model.js";

export const handleSongReaction = async (req, res) => {
    const { songId } = req.params;
    const { type } = req.body; // 'like' or 'dislike'

    try {
        // Validate reaction type
        if (!['like', 'dislike'].includes(type)) {
            return res.status(400).json({ error: "Invalid reaction type" });
        }

        // Check if the song exists
        const song = await Song.findById(songId);
        if (!song) {
            console.log("Song not found");
            return res.status(404).json({ error: "Song not found" });
        }

        // Check if the user has already reacted to the song
        const existingReaction = await Like.findOne({ user: req.user._id, song: songId });

        if (existingReaction) {
            // Remove existing reaction
            await Like.findByIdAndDelete(existingReaction._id);

            if (existingReaction.type === 'like') {
                song.likes = song.likes.filter(userId => userId.toString() !== req.user._id.toString());
                song.likeCount = Math.max(0, song.likeCount - 1);
            } else {
                song.dislikes = song.dislikes.filter(userId => userId.toString() !== req.user._id.toString());
                song.dislikeCount = Math.max(0, song.dislikeCount - 1);
            }

            // If the new reaction is different from the existing one, add it
            if (existingReaction.type !== type) {
                const newReaction = new Like({ 
                    user: req.user._id, 
                    song: songId,
                    type 
                });
                await newReaction.save();

                if (type === 'like') {
                    song.likes.push(req.user._id);
                    song.likeCount += 1;
                } else {
                    song.dislikes.push(req.user._id);
                    song.dislikeCount += 1;
                }
            }
        } else {
            // Add new reaction
            const newReaction = new Like({ 
                user: req.user._id, 
                song: songId,
                type 
            });
            await newReaction.save();

            if (type === 'like') {
                song.likes.push(req.user._id);
                song.likeCount += 1;
            } else {
                song.dislikes.push(req.user._id);
                song.dislikeCount += 1;
            }
        }

        await song.save();

        return res.status(200).json({ 
            message: `Song ${type}d successfully`,
            likeCount: song.likeCount,
            dislikeCount: song.dislikeCount
        });

    } catch (error) {
        console.log("Error in handleSongReaction controller:", error.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
};