import jwt from "jsonwebtoken";
import User from "../models/User.js";

// export const protect =  async (req, res, next) => {
//     let token;
//     if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
//         try {
//             token = req.headers.authorization.split(' ')[1];
//             const possibleID = jwt.verify(token, process.env.JWT_SECRET).id;
//             let user = await User.findById(possibleID).select('-password');
//             if(!user) return res.status(401).json({message: 'User does not exist'});
//             req.user = user;
//             next();
//         } catch (error) {
//             console.error(error);
//             res.status(500).json({message: 'Server Error at auth'});
//         }
//     }
//     else{
//         res.status(401).json({message: 'Not authorized, no token provided'});
//     }
// };

async function protect(req, res, next) {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decoded.id;
      const tokenVersion = decoded.tokenVersion;

      let user = await User.findById(userId).select("-password");
      if (!user) {
        return res.status(401).json({ message: "User does not exist" });
      }

      if (tokenVersion !== user.tokenVersion) {
        return res.status(401).json({ message: "Please log in again." });
      }

      req.user = user;
      next();
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return res.status(401).json({ message: "Please log in again." });
      }

      if (error.name === "JsonWebTokenError") {
        return res.status(401).json({ message: "Invalid token. Please log in again." });
      }

      console.error(error);
      return res.status(500).json({ message: "Server Error at auth" });
    }
  } else {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }
}
export { protect };
