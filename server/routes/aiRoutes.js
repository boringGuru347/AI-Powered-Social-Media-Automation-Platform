import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { generatePost } from '../services/aiServices.js';
const router = express.Router();

router.post("/text", protect, async (req, res) => {
  const userId = req.user._id;
  const prompt = req.body.prompt;
  const platform = req.body.platform;
  try {
      const response = await generatePost({platform, prompt});
      return res.status(200).json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({message: 'Server Error'});
  }

});


export default router;