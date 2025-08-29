# Email OTP Login App

A Next.js application that implements email-based One-Time Password (OTP) authentication with session persistence.

## Features

- ✅ Email input with validation
- ✅ 6-digit OTP generation with 10-minute expiration
- ✅ HMAC SHA256 hashing for secure OTP storage
- ✅ Session management with 7-day httpOnly cookies
- ✅ Protected routes with middleware
- ✅ Sign out functionality
- ✅ Development mode with visible OTP codes

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env.local` file in the root directory:

```env
# Authentication secret (replace with strong random value in production)
AUTH_SECRET=replace_with_strong_random_value_123456789

# SMTP Configuration (for email delivery - optional)
# SMTP_HOST=smtp.ethereal.email
# SMTP_PORT=587
# SMTP_USER=your_user
# SMTP_PASS=your_pass
```

### 3. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## How Code Delivery Works

**Development Mode (Current Implementation):**
- OTP codes are logged to the server console
- A "Dev Only" banner displays the code on the frontend
- No email service required for development

**Production Mode:**
- Uncomment SMTP variables in `.env.local`
- Implement email delivery using Nodemailer or Resend
- Remove the dev banner display

## API Endpoints

- `POST /api/auth/request-otp` - Generate and store OTP
- `POST /api/auth/verify-otp` - Verify OTP and create session
- `POST /api/auth/signout` - Clear session and sign out

## Flow

1. User enters email → OTP generated and displayed
2. User enters 6-digit code → Session created, redirect to `/hello`
3. Protected `/hello` page shows greeting and sign out button
4. Session persists for 7 days with automatic redirects
5. Sign out clears session and returns to home

## Security Features

- HMAC SHA256 hashing for OTP storage
- httpOnly, Secure, SameSite cookies
- 10-minute OTP expiration
- Server-side session validation
- Protected routes with middleware

## Next Steps (If More Time)

- [ ] Implement real email delivery with Nodemailer/Resend
- [ ] Add 30-second resend cooldown
- [ ] Add rate limiting per IP and email
- [ ] Move to SQLite/PostgreSQL with Prisma
- [ ] Add password reset functionality
- [ ] Implement user registration
- [ ] Add email verification
- [ ] Add two-factor authentication

## Tech Stack

- Next.js 15 with App Router
- TypeScript
- Tailwind CSS
- Node.js Crypto module for hashing
- In-memory storage (development)
