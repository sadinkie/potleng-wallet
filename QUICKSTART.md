# Quick Start Guide - Potleng Wallet with Firebase

## 🚀 5-Minute Setup

### Step 1: Create Firebase Project (2 minutes)
1. Go to https://console.firebase.google.com/
2. Click "Add Project"
3. Enter project name: "Potleng-Wallet"
4. Disable Google Analytics (optional)
5. Click "Create Project"

### Step 2: Enable Authentication (1 minute)
1. In Firebase Console, click "Authentication" → "Get Started"
2. Click "Sign-in method" tab
3. Enable "Email/Password"
4. Click "Save"

### Step 3: Create Database (1 minute)
1. Click "Firestore Database" → "Create database"
2. Choose "Start in test mode"
3. Select your location
4. Click "Enable"

### Step 4: Get Your Config (1 minute)
1. Click ⚙️ gear icon → "Project settings"
2. Scroll to "Your apps" section
3. Click web icon (</>)
4. Register app as "Potleng-Wallet-Web"
5. Copy the `firebaseConfig` object

### Step 5: Update Your Code
Replace the Firebase config in these 3 files:
- `frontend/login.html` (around line 38)
- `frontend/register.html` (around line 50)
- `assets/js/firebase-app.js` (around line 5)

Paste your config:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY_HERE",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

### Step 6: Run the App
Open `frontend/login.html` in your browser, or:
```bash
# Option 1: Python
cd frontend
python -m http.server 8080

# Option 2: Node.js http-server
npm install -g http-server
http-server frontend -p 8080
```

Then visit: http://localhost:8080

## 🎉 That's it!

You can now:
- Register a new account
- Login
- Add cards (bank, store, ID, etc.)
- All data is stored in Firebase Firestore

## 📋 Important Security Rules

Before deploying to production, update Firestore rules:

1. Go to Firestore Database → Rules
2. Replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /cards/{cardId} {
      allow read, write: if request.auth != null && resource.data.user_id == request.auth.uid;
      allow create: if request.auth != null && request.resource.data.user_id == request.auth.uid;
    }
  }
}
```

3. Click "Publish"

## 🔧 Optional: Backend Server Setup

If you want to use the Node.js backend (optional):

1. Download service account key from Firebase Console:
   - Project Settings → Service Accounts → Generate new private key
2. Save as `backend/serviceAccountKey.json`
3. Install dependencies:
```bash
cd backend
npm install
```
4. Start server:
```bash
npm start
```

## 📝 Notes

- Test mode Firestore rules expire in 30 days
- Update security rules before that!
- Never commit `serviceAccountKey.json` to Git
- The `.gitignore` file is already configured

## ❓ Need Help?

See the full `README.md` for detailed documentation.
