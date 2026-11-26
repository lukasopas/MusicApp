import express from 'express';
import { protectRoute } from '../middleware/protectRoute.js';
import { followUnfollowUser, getUserProfile, uploadProfileImage,getProfileImage, updateUserBio} from '../controllers/user.controller.js';
import { profileUpload } from '../middleware/mutler.js';

const router = express.Router();

router.get("/profile/:username",protectRoute, getUserProfile)
router.get("/suggested",protectRoute, getUserProfile)
router.post("/follow/:id",protectRoute, followUnfollowUser)
router.post("/:userId/profile-image", protectRoute, (req, res, next) => {
    // Verify user is updating their own profile
    if (req.params.userId !== req.user._id.toString()) {
        return res.status(403).json({ error: "Not authorized to update other user's profile" });
    }
    next();
}, profileUpload.single("image"), uploadProfileImage);
router.get("/profile-image/:imageId", getProfileImage);
router.patch("/bio", protectRoute, updateUserBio);
//router.post("/update",protectRoute, updateUserProfile)

export default router;