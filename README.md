# Shivam Loan Backend

NestJS API for Shivam Loans with MongoDB persistence.

## Setup

1. Copy environment values:

```bash
cp .env.example .env
```

2. Start MongoDB locally. The app uses the local `loan-db` database by default, or you can update `MONGODB_URI` in `.env`.
Set `APPLICATION_FIELD_ENCRYPTION_KEY` in `.env` to encrypt stored PAN and Aadhaar values with your own secret.
Set `AUTH_SESSION_TTL_MS` to change the session lifetime. It defaults to `3600000` milliseconds, or 1 hour.
Phone OTP records are stored in `phoneotps` with a TTL index on `expiresAt`; auth sessions are stored in `authsessions` with explicit `userId`, `sessionId`, and a TTL index on `expiresAt`.
Loan applications store the parent record in `loanapplications` and split form sections into `applicationapplicantdetails`, `applicationidentitydetails`, `applicationfinancialdetails`, `applicationproductdetails`, `applicationaddressdetails`, and `applicationaccountdetails`.

```bash
docker compose up -d mongo
```

If you already have MongoDB installed locally, you can run `mongod` instead.

3. Install and run:

```bash
npm install
npm run start:dev
```

The API runs on `http://localhost:3000/api`.

## Endpoints

- `POST /api/auth/phone/send-otp` sends a six-digit phone OTP.
- `POST /api/auth/phone/verify-otp` verifies the OTP and creates a one-hour DB-backed session.
- `POST /api/auth/session/refresh` rotates the refresh token and extends the session.
- `POST /api/auth/session/logout` deletes the current session.
- `GET /api/loan-products` returns all seeded loan products.
- `GET /api/loan-products/:slug` returns one loan product.
- `POST /api/applications` saves a loan application. Requires `Authorization: Bearer <token>`.
- `GET /api/applications/mine` returns applications for the logged-in phone number.
