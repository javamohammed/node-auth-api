import express from "express";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/error.middleware.js";
import { globalLimiter, authLimiter } from "./middlewares/rateLimit.js";
import authRoutes from "./routes/auth.routes.js";
import helmet from "helmet";
import cors from "cors";
import csurf from "csurf";
import xss from "xss-clean";
import mongoSanitize from "express-mongo-sanitize"; // harmless for SQL but helps if you use Mongo
import compression from "compression"

const app = express();





app.use(xss()); // prevents basic XSS in input
app.use(mongoSanitize()); // remove $ and . from input


// use cookie-based CSRF (server signs token in a cookie)
const csrfProtection = csurf({
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  }
});

// expose a route to fetch the CSRF token (for SPA)
app.get("/csrf-token", csrfProtection, (req, res) => {
  // send token in body (frontend reads this and uses it in subsequent requests)
  res.json({ csrfToken: req.csrfToken() });
});
 




const allowedOrigins = [process.env.CLIENT_URL]; // add production URL(s)
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true); // allow curl/postman (if desired)
    if (allowedOrigins.includes(origin)) cb(null, true);
    else cb(new Error("CORS policy violation"), false);
  },
  credentials: true, // important for cookies
  methods: ["GET","POST","PUT","DELETE","OPTIONS"]
}));


app.use(helmet({
  // Adjust or enable CSP if you serve frontend assets
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"], // extend with your CDN if needed
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      frameAncestors: ["'none'"],
    }
  },
  crossOriginResourcePolicy: { policy: "same-site" },
}));

// HSTS (only in production behind HTTPS)
if (process.env.NODE_ENV === "production") {
  app.use(helmet.hsts({
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  }));
}


app.use(compression());

app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRoutes);
app.use(globalLimiter);
app.use("/auth/login", authLimiter);
app.use("/auth/forgot-password", authLimiter);
app.use("/auth/register", authLimiter);
app.use(errorHandler);

export default app;
