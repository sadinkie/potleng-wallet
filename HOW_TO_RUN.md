# How to Run Potleng Wallet

## 🚀 Quick Start (Recommended - No Backend Needed!)

Since your frontend uses Firebase directly, you can run the app **without the backend server**:

### Step 1: Update Firebase Config in Frontend Files

You already have your Firebase config! Update it in these 3 files:

**File 1: `frontend/login.html`** (around line 38)
**File 2: `frontend/register.html`** (around line 50)
**File 3: `assets/js/firebase-app.js`** (around line 5)

Replace the placeholder with:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyDy4IfPYjtak1UMvRwhQOmH9GQ59DxhDVU",
  authDomain: "potleng-7241b.firebaseapp.com",
  projectId: "potleng-7241b",
  storageBucket: "potleng-7241b.firebasestorage.app",
  messagingSenderId: "735958878111",
  appId: "1:735958878111:web:b0fae4ec431384a2529faa",
  measurementId: "G-VFFSMXDNM9"
};
```

### Step 2: Enable Firestore Database

1. Go to https://console.firebase.google.com/
2. Select your project: **potleng-7241b**
3. Click "Firestore Database" in the left sidebar
4. Click "Create database"
5. Choose "Start in test mode"
6. Select a location (choose closest to you)
7. Click "Enable"

### Step 3: Set Firestore Security Rules

After creating the database, go to the "Rules" tab and replace with:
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
Click "Publish"

### Step 4: Run the Frontend

**Option A: Open directly in browser**
```powershell
# Navigate to frontend folder
cd c:\Users\Sadie\Desktop\TheWallet\Bytes1Wallet\frontend

# Open login.html in your default browser
start login.html
```

**Option B: Use Python HTTP Server (Recommended)**
```powershell
cd c:\Users\Sadie\Desktop\TheWallet\Bytes1Wallet\frontend
python -m http.server 8080
```
Then visit: http://localhost:8080/login.html

**Option C: Use Node.js http-server**
```powershell
# Install http-server globally (first time only)
npm install -g http-server

# Run server
cd c:\Users\Sadie\Desktop\TheWallet\Bytes1Wallet\frontend
http-server -p 8080
```
Then visit: http://localhost:8080/login.html

---

## 🔧 Optional: Running with Backend Server

If you want to use the backend server (for additional API endpoints or server-side encryption):

### Step 1: Get Service Account Key

1. Go to https://console.firebase.google.com/
2. Select your project: **potleng-7241b**
3. Click the gear icon ⚙️ → **Project Settings**
4. Go to **Service Accounts** tab
5. Click **"Generate new private key"**
6. A JSON file will download - **rename it to `serviceAccountKey.json`**
7. Move it to: `c:\Users\Sadie\Desktop\TheWallet\Bytes1Wallet\backend\serviceAccountKey.json`

### Step 2: Install Backend Dependencies
```powershell
cd c:\Users\Sadie\Desktop\TheWallet\Bytes1Wallet\backend
npm install
```

### Step 3: Start Backend Server
```powershell
npm start
```
Server will run at: http://localhost:5000

### Step 4: Run Frontend
Open another terminal:
```powershell
cd c:\Users\Sadie\Desktop\TheWallet\Bytes1Wallet\frontend
python -m http.server 8080
```
Visit: http://localhost:8080/login.html

---

## ✅ Testing the App

1. **Register a new account**
   - Go to the register page
   - Enter name, email, password
   - Click "Sign Up"

2. **Login**
   - Use the email and password you just created
   - Click "Login"

3. **Add a card**
   - Click "+ Add Card / Scan"
   - Fill in card details
   - Choose card type (Bank, Store, ID, etc.)
   - Click "Add Card"

4. **View your cards**
   - Click on any category (Banking Cards, Loyalty Cards, etc.)
   - Your cards will be stored in Firebase Firestore

---

## 🐛 Troubleshooting

### "Firebase: Error (auth/invalid-api-key)"
- Make sure you updated the Firebase config in all 3 files
- Double-check that you copied the correct values

### "Missing or insufficient permissions"
- Make sure you set up Firestore security rules
- Verify you're logged in

### Backend won't start
- Make sure `serviceAccountKey.json` exists in the backend folder
- Run `npm install` first

### Cards not saving
- Check browser console (F12) for errors
- Make sure Firestore database is created
- Verify security rules are set correctly

---

## 📱 Current Status

✅ Firebase Authentication enabled
✅ Firebase config available
⚠️ Need to update config in 3 frontend files
⚠️ Need to create Firestore database
⚠️ Need to set Firestore security rules
⚠️ Backend needs serviceAccountKey.json (optional)

---

## 🎯 Next Steps

1. Update Firebase config in the 3 frontend files (5 minutes)
2. Create Firestore database in Firebase Console (2 minutes)
3. Set security rules (1 minute)
4. Run the frontend and test! (1 minute)

Total setup time: **~10 minutes**

---

Need help? Check QUICKSTART.md for a step-by-step guide!
