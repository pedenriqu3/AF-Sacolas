export const env = {
  port: Number(process.env.PORT) || 3001,
  jwtSecret: process.env.JWT_SECRET || "af_sacolas_secret_key_2026",
  appPublicUrl: process.env.APP_PUBLIC_URL || "http://localhost:5173",
  corsOrigins: (process.env.CORS_ORIGIN || "*")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
