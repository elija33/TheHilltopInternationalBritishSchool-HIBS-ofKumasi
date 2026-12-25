import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET;
const EXPIRES_IN = "12h";

export const signSession = (payload) => jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });

export const verifySession = (token) => jwt.verify(token, SECRET);
