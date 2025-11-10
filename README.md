# 🛡️ Node.js RESTful Authentication Backend

A **secure, scalable authentication backend** built with  
**Node.js + Express + Sequelize (SQLite)** using **JWT (Access + Refresh Tokens)** and **HTTP-only cookies**.

It supports registration with email verification, login/logout, token refresh, password reset with email links, and includes **advanced security hardening** for production.

---

## 🚀 Features

### 🔐 Authentication
- **User registration** with email + password  
- **Email verification** via token link  
- **Login / Logout**  
- **Access & Refresh tokens**
  - Access token (15 min)
  - Refresh token (7 days)
  - Tokens stored in **HTTP-only cookies**
- **Token rotation & invalidation**
- **JWT authentication middleware**

### 🔁 Token Management
- Refresh expired access token via `/auth/refresh`
- Rotating refresh tokens for better security
- Secure cookie configuration for production

### 🔑 Password Recovery
- **Forgot password**: sends reset email with a secure one-time link  
- **Reset password**: securely updates hashed password  
- **Hashed reset tokens** (SHA-256)  
- **Rate-limited reset requests**
  - Max 3 per user/hour
  - Max 5 per IP/hour

### 🧱 Architecture
- Clean modular structure (controllers / services / routes / utils)
- Sequelize ORM with SQLite (switchable to PostgreSQL/MySQL)
- Ready for Docker or microservices

### 🧰 Security Hardening
- **Helmet** → secure headers  
- **CORS** → strict origin policy  
- **Rate limiting** (global & per-auth route)  
- **CSRF protection** with cookie tokens  
- **XSS & injection sanitization**  
- **Account lockout + brute-force defense**  
- **HSTS** (HTTPS enforcement)  
- **bcrypt** for password hashing  
- **JWT rotation** & secure cookies  
- **Centralized logging** with Winston  
- **Environment-based secrets**

---

## 🧩 Tech Stack

| Component | Technology |
|------------|-------------|
| Runtime | Node.js (v18+) |
| Framework | Express |
| Database | SQLite (via Sequelize ORM) |
| Auth | JWT + Cookies |
| Mailing | Nodemailer |
| Validation | Joi |
| Security | Helmet · csurf · rate-limit · bcrypt |
| Logging | Winston |
| Env Mgmt | dotenv |

---

## 📁 Folder Structure

src/
├─ config/
│ ├─ env.js
│ └─ db.js
├─ controllers/
│ └─ auth.controller.js
├─ services/
│ └─ auth.service.js
├─ middlewares/
│ ├─ auth.middleware.js
│ ├─ error.middleware.js
│ └─ rateLimit.js
├─ models/
│ └─ user.model.js
├─ routes/
│ └─ auth.routes.js
├─ utils/
│ ├─ token.util.js
│ ├─ email.util.js
│ ├─ crypto.util.js
│ └─ logger.util.js
├─ app.js
└─ server.js


---

## ⚙️ Environment Variables

Create a `.env` file in the project root:

PORT=4000
NODE_ENV=development
JWT_ACCESS_SECRET=supersecretaccess
JWT_REFRESH_SECRET=supersecretrefresh
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
BCRYPT_SALT_ROUNDS=12
EMAIL_USER=your_email@gmail.com

EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:3000

COOKIE_SECRET=your_cookie_secret


> 🔒 In production, keep secrets in a vault or environment store.

---

## 🧠 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|-----------|-------------|------|
| POST | `/auth/register` | Register new user | ❌ |
| GET | `/auth/verify/:token` | Verify email | ❌ |
| POST | `/auth/login` | Login user | ❌ |
| POST | `/auth/logout` | Logout user | ✅ |
| POST | `/auth/refresh` | Refresh access token | ✅ |
| POST | `/auth/forgot-password` | Send reset email | ❌ |
| POST | `/auth/reset-password` | Reset password | ❌ |
| GET | `/auth/me` | Get user profile | ✅ |
| GET | `/csrf-token` | Get CSRF token | ❌ |

---

## 🧰 Setup & Run

### 1. Clone the repo
```bash
git clone https://github.com/javamohammed/node-auth-api.git
cd node-auth-api

2. Install dependencies
npm install

3. Initialize database

SQLite is auto-created on first run.
To reset:
rm database.sqlite
npm run dev

4. Run the server
npm run dev        # development
NODE_ENV=production npm start   # production


Server runs at http://localhost:4000

🔑 Auth Flow Summary

Register → Verify Email

Login → Get access + refresh cookies

Access protected routes (/auth/me)

Refresh tokens automatically before expiry

Forgot / Reset Password

Logout clears cookies

🔒 Security Layers
Layer	Purpose
Helmet	Secure headers
HSTS	Force HTTPS
CORS	Restrict origins
Rate-limit	Throttle brute-force
CSRF	Cookie token protection
XSS-clean	Sanitize inputs
bcrypt	Hash passwords
Hashed reset tokens	DB-safe
JWT rotation	Limit stolen token window
Secure cookies	httpOnly · sameSite · secure
Logging	Security events
Env secrets	No secrets in code
🧱 Rate Limits
Scope	Limit	Window
Global	200 reqs	15 min
Login/Register	8 reqs	15 min
Forgot Password	3 per user / 5 per IP	1 hr
🧰 Production Recommendations

Always run behind HTTPS

Enable secure: true and sameSite: none for cookies

Use Redis for rate-limit counters and CSRF/session storage

Regularly rotate JWT secrets

Centralize logs (Datadog, ELK, CloudWatch)

Run npm audit regularly

🧠 Future Enhancements

Multi-factor authentication (2FA)

OAuth / social logins

Redis caching for tokens/sessions

Docker + CI/CD pipeline

Swagger (OpenAPI) docs

User activity audit log

🧪 Example Protected Route
import { authenticate } from "../middlewares/auth.middleware.js";

router.get("/me", authenticate, (req, res) => {
  res.json({
    message: "Protected route",
    user: req.user,
  });
});

🧰 Scripts
Command	Description
npm run dev	Start with nodemon
npm start	Start in production
npm audit	Security check
📜 License

MIT License © 2025 by @javamohammed

💬 Support

⭐ Star the repo → github.com/javamohammed/node-auth-api

🐛 Report issues → Issues Page

💬 Feedback or questions? Open a discussion!


---

✅ **Done!**  
Your `README.md` is now **100% personalized** for:  
📦 Repo: [`node-auth-api`](https://github.com/javamohammed/node-auth-api)  
👤 Author: [@javamohammed](https://github.com/javamohammed)

Would you like me to also generate a **shorter GitHub description + tags section** (for the repo homepage and SEO)?
