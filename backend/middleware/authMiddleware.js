import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  let token;

  // 1. Check if the request includes "Authorization: Bearer <token>"
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      // 2. Split "Bearer <token>" by space and grab the second item (the actual token)
      token = req.headers.authorization.split(" ")[1];

      // 3. Verify the token wasn't tampered with using our secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 4. Find that user in MongoDB (without fetching their password) and attach to req.user
      req.user = await User.findById(decoded.id).select("-password");

      // 5. Move forward to the actual route controller
      return next();
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, invalid token" });
    }
  }

  return res.status(401).json({ message: "Not authorized, no token provided" });
};