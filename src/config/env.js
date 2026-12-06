export const env = {
  PORT: process.env.PORT ?? 5000,
  MONGO_URI: process.env.MONGO_URI ?? "mongodb://localhost:27017/test",
  SALT_ROUNDS: Number(process.env.SALT_ROUNDS) || 12,
  JWT_SECRET: process.env.JWT_SECRET,
};