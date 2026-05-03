# Deployment Guide: Election Sathi

This guide outlines the steps to deploy the **Election Sathi** application to production using Firebase.

## Prerequisites
- [Node.js 18+](https://nodejs.org/)
- [Firebase CLI](https://firebase.google.com/docs/cli) (`npm install -g firebase-tools`)
- A Google Cloud / Firebase account

## 1. Firebase Project Setup
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Create a new project named **Election Sathi**.
3. Enable **Authentication** (Google Sign-In).
4. Enable **Cloud Firestore** in production mode.
5. Enable **Cloud Functions** (requires Blaze plan).
6. Enable **Hosting**.

## 2. Local Initialization
Run the following in the project root:
```bash
firebase login
firebase use --add
```
Select your project and give it an alias (e.g., `prod`).

## 3. Environment Variables
Create a `.env.production` file in the root with your Firebase config:
```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
...
```

## 4. Build and Deploy

### Frontend (Hosting)
```bash
npm install
npm run build
```

### Backend (Functions)
```bash
cd functions
npm install
cd ..
```

### Full Deployment
```bash
firebase deploy
```

## 5. Security Rules
Ensure `firestore.rules` and `storage.rules` are deployed:
```bash
firebase deploy --only firestore:rules
```

## 6. Post-Deployment
- Set up **Google Analytics** in the Firebase console.
- Configure **FCM** for notifications.
- Monitor logs using `firebase functions:log`.
