import { connect } from "mongoose";
import { env } from "./env.js";

export const connectDB = async () => {
    await connect(env.MONGO_URI);
    console.log('mongo connected successfully');
};