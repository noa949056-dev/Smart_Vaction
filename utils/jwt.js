import jwt from "jsonwebtoken";
import { env } from "../src/config/env.js";

export const createToken = ({ _id, role }) => {
    const secret = env.JWT_SECRET;

    if (!secret) {
        throw new Error("JWT_SECRET is not configured");
    }

    return jwt.sign(
        { _id: _id.toString(), role },
        secret,
        { expiresIn: "7d" }
    );
};