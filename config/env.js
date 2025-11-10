import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: process.env.PORT || 4000,
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || "access_secret",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "refresh_secret",
  db: {
    dialect: "sqlite",
    storage: "./database.sqlite",
    logging: false
  },
  email: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
};

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production", // true in prod (HTTPS required)
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax", // none only if cross-site (with HTTPS)
  // domain: process.env.COOKIE_DOMAIN // set if you have subdomains
};