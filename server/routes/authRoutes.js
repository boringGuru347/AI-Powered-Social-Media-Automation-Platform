import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { verifyGoogleToken } from "../services/googleAuthService.js";
const router = express.Router();

const saltRounds = 10;

function createJWTToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "2d",
  });
}

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email: email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    user = new User({ name: name, email: email, password: hashedPassword });
    await user.save();
    const Createdtoken = createJWTToken(user);
    return res.status(201).json({
      message: "Registered",
      token: Createdtoken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).send("Server Error");
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password fields are required",
    });
  }
  try {
    let user = await User.findOne({ email: email });
    if (!user) {
      return res.status(400).json({ message: "User does not exists" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (isMatch) {
      const Createdtoken = createJWTToken(user);
      return res.status(200).json({
        message: "Logged in",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
        },
        token: Createdtoken,
      });
    } else {
      return res.status(400).json({ message: "Wrong credentials" });
    }
  } catch (error) {
    console.log(error);
    res.status(500).send("Server Error");
  }
});

router.post("/google", async (req, res) => {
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
    } else {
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
});

export default router;
