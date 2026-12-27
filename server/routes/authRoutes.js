import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { verifyGoogleToken } from "../services/googleAuthService.js";
import { protect } from '../middleware/authMiddleware.js';
const router = express.Router();


function createJWTToken(user) {
  return jwt.sign({ id: user._id, tokenVersion: user.tokenVersion }, process.env.JWT_SECRET, {
    expiresIn: "2d",
  });
}

async function handleRegistration(req, res) {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email: email });
    if (!user) {
      const saltRounds = 10;
      const hash = await bcrypt.hash(password, saltRounds);
      const userInfo = { name: name, email: email, password: hash };
      user = new User(userInfo);
      await user.save();
      let token = createJWTToken(user);
      return res.status(201).json({
        message: "New user created successfully",
        token: token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
        },
      });
    }
    return res.status(400).json({ message: "User already exists" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server Error" });
  }
}


async function handleLogin(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password fields are required" });
  }
  try {
    let user = await User.findOne({ email: email });
    if (user) {
      if (!user.password) {
        return res.status(401).json({ message: "Email or password are wrong" });
      }
      const verified = await bcrypt.compare(password, user.password);
      if (verified) {
        let token = createJWTToken(user);
        return res.status(200).json({
          message: "User verified successfully",
          token: token,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
          },
        });
      } else {
        return res.status(401).json({ message: "Email or password are wrong" });
      }
    }
    return res.status(400).json({ message: "User does not exist" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server Error" });
  }
}

async function handleGoogleLogin(req, res){
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({
        message: "Credential is required",
      });
    }
    const payload = await verifyGoogleToken(credential);
    let user = await User.findOne({ email: payload.email });
    if (!user) {
      user = await User.create({
        name: payload.name,
        email: payload.email,
        googleId: payload.sub,
        avatar: payload.picture,
        provider: "google",
      });
    } 
    else {
      if (!user.googleId) {
        user.googleId = payload.sub;
        user.provider = "google";
        user.avatar = payload.picture;

        await user.save();
      }
    }

    const token = createJWTToken(user);
    return res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(401).json({
      message: "Invalid Google token",
    });
  }
} 

async function handleLogout(req, res) {
  const userId = req.user._id; 
  try {
    await User.findByIdAndUpdate(userId, {$inc : {tokenVersion: 1}});
    return res.status(200).json({message: "Logged out successfully"});
  } catch (error) {
    return res.status(500).json({message: "You could not be logged out"});
  }
}

router.post("/register", handleRegistration);
router.post("/login", handleLogin);
router.post("/google", handleGoogleLogin);
router.post("/logout", protect, handleLogout);

export default router;
