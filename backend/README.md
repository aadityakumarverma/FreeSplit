# FreeSplit Backend API 🚀

A production-grade Node.js, Express, TypeScript, and MongoDB backend for **FreeSplit** featuring **Google OAuth Login** and **Firebase Cloud Messaging (FCM)** push notifications.

---

## 🛠 Tech Stack

- **Runtime**: Node.js (>= 20.0)
- **Language**: TypeScript (Strict Mode)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Google OAuth2 (`google-auth-library`) + JWT (Access & Refresh tokens)
- **Push Notifications**: Firebase Cloud Messaging via `firebase-admin`
- **Validation**: Zod schema validation middleware
- **Security**: Helmet, CORS, Express-Rate-Limit

---

## 📁 Project Structure

```text
src/
├── config/             # DB, Environment (Zod), and Firebase Admin init
├── constants/          # Currencies, Split types, Categories matching FreeSplit app
├── controllers/        # HTTP controllers (Auth, User, Group, Expense, Settlement)
├── middlewares/        # Auth, Validation, Global Error Handler
├── models/             # Mongoose Schemas (User, Group, Expense, Settlement)
├── routes/             # Express v1 modular routing
├── services/           # Core business logic & Notification dispatcher
├── utils/              # ApiError, ApiResponse, asyncHandler
├── validations/        # Zod validation schemas
├── app.ts              # Express application configuration
└── server.ts           # Server bootstrap & graceful shutdown
```

---

## ⚙️ Setup & Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in the parameters:
```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/freesplit
JWT_ACCESS_SECRET=your_super_secret_access_jwt_key_at_least_32_characters_long
JWT_REFRESH_SECRET=your_super_secret_refresh_jwt_key_at_least_32_characters_long
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=30d
GOOGLE_CLIENT_ID=your_google_web_client_id.apps.googleusercontent.com
FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json
```

---

## 🔑 Google Login Setup Guide

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a Project (e.g. `FreeSplit`).
3. Under **APIs & Services > Credentials**:
   - Create an **OAuth 2.0 Client ID** of type **Web application**.
   - Copy the Client ID (e.g. `xxxx-yyyy.apps.googleusercontent.com`).
   - Paste this into `GOOGLE_CLIENT_ID` in your `.env`.
4. For Android client:
   - Create another OAuth Client ID of type **Android**.
   - Add your package name: `com.freesplit` (or your app package name).
   - Add SHA-1 fingerprint (obtain via `./gradlew signingReport` in `FreeSplit/android`).
5. In the React Native app, initialize `@react-native-google-signin/google-signin` with the **Web Client ID**.

---

## 🔔 Firebase Cloud Messaging (FCM) Setup Guide

1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Open **Project Settings > Service accounts**.
3. Click **Generate new private key**.
4. Save the downloaded JSON file as `firebase-service-account.json` in the root of this backend project.
*(Note: If the file is omitted in development, notifications will safely log to console instead of crashing)*.

---

## 🚀 Running the Server

### Development Mode (with hot-reload)
```bash
npm run dev
```

### Production Build & Run
```bash
npm run build
npm start
```

---

## 📡 API Reference (`/api/v1`)

### 1. Authentication
- `POST /api/v1/auth/google` — Sign in with Google ID token
  ```json
  { "idToken": "eyJhbGciOi..." }
  ```
- `POST /api/v1/auth/refresh-token` — Refresh expired JWT access token
  ```json
  { "refreshToken": "..." }
  ```
- `GET /api/v1/auth/profile` *(Bearer)* — Get authenticated user's profile

### 2. User & Device Tokens
- `POST /api/v1/users/fcm-token` *(Bearer)* — Register device FCM token
  ```json
  { "token": "fcm_token_string", "platform": "android" }
  ```
- `DELETE /api/v1/users/fcm-token` *(Bearer)* — Unregister token on logout
- `GET /api/v1/users/search?q=aaditya` *(Bearer)* — Search users by name/email

### 3. Groups
- `POST /api/v1/groups` *(Bearer)* — Create a group
- `GET /api/v1/groups` *(Bearer)* — Get all groups user belongs to
- `GET /api/v1/groups/:groupId` *(Bearer)* — Get single group details
- `POST /api/v1/groups/:groupId/members` *(Bearer)* — Add member to group
- `GET /api/v1/groups/:groupId/balances` *(Bearer)* — Get calculated balances and debts

### 4. Expenses
- `POST /api/v1/expenses` *(Bearer)* — Add expense (auto-triggers FCM push to members)
- `GET /api/v1/expenses/group/:groupId` *(Bearer)* — Get group expenses
- `DELETE /api/v1/expenses/:expenseId` *(Bearer)* — Delete expense

### 5. Settlements
- `POST /api/v1/settlements` *(Bearer)* — Record debt settlement (auto-triggers FCM to payee)
- `GET /api/v1/settlements/group/:groupId` *(Bearer)* — Get group settlements
