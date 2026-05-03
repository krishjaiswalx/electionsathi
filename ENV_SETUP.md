# Environment Setup Guide: Election Sathi

This document explains how to set up the environment variables for local development and production.

## Local Development (.env.local)

1. Create a file named `.env.local` in the root directory.
2. Add your Firebase Web App configuration:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=election-sathi.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=election-sathi
VITE_FIREBASE_STORAGE_BUCKET=election-sathi.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
VITE_FIREBASE_MEASUREMENT_ID=G-ABCDEF
```

## Cloud Functions Environment

To set secrets or config for Cloud Functions (if needed):
```bash
firebase functions:secrets:set STRIPE_API_KEY
```

## Firebase Emulators

For local testing without touching production data, we have configured emulators in `firebase.json`.
To start them:
```bash
firebase emulators:start
```

The application will automatically connect to emulators if they are running (requires additional logic in `config.js` which is standard for production apps).
