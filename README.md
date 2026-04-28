# Shivam Loan Backend

NestJS API for Shivam Loans with MongoDB persistence.

## Setup

1. Copy environment values:

```bash
cp .env.example .env
```

2. Start MongoDB locally. The app uses the local `loan-db` database by default, or you can update `MONGODB_URI` in `.env`.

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

- `POST /api/auth/phone` verifies phone login/signup and returns a bearer token.
- `GET /api/loan-products` returns all seeded loan products.
- `GET /api/loan-products/:slug` returns one loan product.
- `POST /api/applications` saves a loan application. Requires `Authorization: Bearer <token>`.
- `GET /api/applications/mine` returns applications for the logged-in phone number.
