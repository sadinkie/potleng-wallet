# Potleng Wallet - Firebase Integration Guide

## Overview
This project has been migrated to use Firebase as the database and authentication system. All user data, authentication, and card storage are now handled through Firebase services.

## Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)
- A Firebase account (free tier is sufficient)

## Firebase Setup

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project" or select an existing project
3. Follow the setup wizard to create your project
4. Once created, you'll be on your project dashboard

### 2. Enable Firebase Authentication

1. In the Firebase Console, click on "Authentication" in the left sidebar
2. Click "Get Started"
3. Go to the "Sign-in method" tab
4. Enable "Email/Password" authentication
5. Click "Save"

### 3. Create Firestore Database

1. In the Firebase Console, click on "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose "Start in test mode" (you can secure it later)
4. Select a location close to your users
5. Click "Enable"

### 4. Set Up Firestore Security Rules (Important!)

After creating the database, go to the "Rules" tab and replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Users can only read/write their own cards
    match /cards/{cardId} {
      allow read, write: if request.auth != null && resource.data.user_id == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.user_id == request.auth.uid;
    }
  }
}
```

### 5. Get Firebase Configuration

1. In Firebase Console, click the gear icon (⚙️) next to "Project Overview"
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. Click on the web icon (</>) to add a web app
5. Register your app with a nickname (e.g., "Potleng Wallet")
6. Copy the `firebaseConfig` object that appears

### 6. Get Firebase Admin SDK Service Account Key

1. In Firebase Console, go to Project Settings (gear icon)
2. Click on the "Service accounts" tab
3. Click "Generate new private key"
4. Save the downloaded JSON file as `serviceAccountKey.json`
5. Place this file in the `backend/` directory

**IMPORTANT**: Never commit `serviceAccountKey.json` to version control!

## Project Configuration

### 1. Update Firebase Configuration in Frontend Files

Replace the placeholder Firebase config in these files with your actual configuration:

- `frontend/login.html` (line ~38)
- `frontend/register.html` (line ~50)
- `assets/js/firebase-app.js` (line ~5)

Replace this:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

With your actual config from Firebase Console.

### 2. Install Dependencies

```bash
cd backend
npm install
```

This will install:
- express (web server)
- firebase-admin (backend Firebase SDK)
- firebase (frontend Firebase SDK)
- cors (cross-origin requests)
- body-parser (JSON parsing)

### 3. Add Service Account Key

Place your `serviceAccountKey.json` file in the `backend/` directory.

## Running the Application

### Option 1: Frontend Only (Recommended for development)

Since Firebase handles authentication and database operations directly from the frontend, you can run the app without the backend server:

1. Open `frontend/index.html` in a web browser
2. Or use a simple HTTP server:
```bash
# Using Python 3
python -m http.server 8080

# Using Node.js http-server (install first: npm install -g http-server)
http-server frontend -p 8080
```

Then navigate to `http://localhost:8080`

### Option 2: With Backend Server (Optional)

If you need the backend for additional encryption/decryption or API endpoints:

```bash
cd backend
npm start
```

The backend server will run on `http://localhost:5000`

Then open `frontend/index.html` in your browser.

## Project Structure

```
Bytes1Wallet/
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── img/
│   └── js/
│       ├── app.js (old - no longer used)
│       └── firebase-app.js (new - Firebase integrated)
├── backend/
│   ├── firebase-config.js (Firebase config reference)
│   ├── server.js (Express server with Firebase Admin)
│   ├── serviceAccountKey.json (YOUR SERVICE ACCOUNT KEY - DO NOT COMMIT!)
│   └── package.json
├── frontend/
│   ├── index.html (Main app)
│   ├── login.html (Login page with Firebase Auth)
│   └── register.html (Registration page with Firebase Auth)
└── README.md (this file)
```

## Features

### Authentication
- User registration with email/password (Firebase Authentication)
- User login with email/password (Firebase Authentication)
- Secure session management with Firebase ID tokens
- Automatic logout on session expiration

### Card Storage
- Store multiple card types: Bank Cards, Store Cards, IDs, Licenses, Membership
- Automatic encryption for sensitive bank card data
- Real-time sync across devices (if logged in)
- Search and filter cards by type
- Barcode generation and scanning support

### Security Features
- Encrypted card numbers and expiry dates for bank cards
- Firestore security rules prevent unauthorized access
- Firebase ID token verification
- User-specific data isolation

## Firestore Data Structure

### Users Collection
```javascript
users/{userId}
  - full_name: string
  - email: string
  - created_at: timestamp
```

### Cards Collection
```javascript
cards/{cardId}
  - user_id: string (references users/{userId})
  - type: string (bank, store, id, license, membership)
  - name: string
  - nickname: string
  - number: string (encrypted for bank cards)
  - expiry: string (encrypted for bank cards)
  - created_at: timestamp
```

## Troubleshooting

### "Firebase: Error (auth/invalid-api-key)"
- Double-check that you've replaced all placeholder Firebase config values with your actual values
- Make sure the API key is correct in Firebase Console

### "Missing or insufficient permissions"
- Check your Firestore security rules
- Make sure you're logged in
- Verify the user_id in cards matches the authenticated user

### Cards not loading
- Check browser console for errors
- Verify Firestore database is created and has the correct security rules
- Make sure you're logged in

### Backend server won't start
- Verify `serviceAccountKey.json` is in the `backend/` directory
- Check that all npm packages are installed (`npm install`)
- Ensure no other process is using port 5000

## Security Considerations

1. **Never commit sensitive files**:
   - Add `serviceAccountKey.json` to `.gitignore`
   - Don't share your Firebase config publicly if using Firebase Realtime Database or if rules are not secure

2. **Firestore Rules**: 
   - The test mode rules expire after 30 days
   - Update to production rules before deploying

3. **HTTPS**:
   - Always use HTTPS in production
   - Firebase requires HTTPS for authentication in production

4. **Environment Variables**:
   - Consider using environment variables for sensitive config in production

## Next Steps

1. Add `.gitignore` file:
```
backend/serviceAccountKey.json
node_modules/
.env
```

2. Secure Firestore rules for production
3. Add password reset functionality
4. Implement email verification
5. Add profile management features
6. Deploy to hosting (Firebase Hosting, Netlify, Vercel, etc.)

## Support

For Firebase documentation:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Cloud Firestore](https://firebase.google.com/docs/firestore)

## License

This project is for educational purposes.
