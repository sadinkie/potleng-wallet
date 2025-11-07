# Admin Portal Setup Guide

## Overview
The POTLENG admin portal allows you to manage user approvals and suspensions. New users must be approved by an admin before they can access the application.

## Setup Instructions

### 1. Configure Admin Email

Update the admin email in **TWO** locations:

#### A. Frontend (admin.js)
File: `frontend/assets/js/admin.js`
```javascript
const ADMIN_EMAIL = "your-admin-email@example.com";
```
Change this to your actual email address.

#### B. Backend (server.js)
File: `backend/server.js`
```javascript
const ADMIN_EMAIL = "your-admin-email@example.com";
```
Change this to the same email address.

### 2. Create Admin Account

1. Go to Firebase Console: https://console.firebase.google.com/
2. Select your project: `potleng-7241b`
3. Go to Authentication → Users
4. Add a new user with your admin email and password
5. Go to Firestore Database
6. Create a document in the `users` collection:
   - Document ID: Your Firebase UID (from Authentication)
   - Fields:
     ```
     email: "your-admin-email@example.com"
     full_name: "Your Name"
     approved: true
     created_at: (timestamp)
     ```

### 3. Start Backend Server (Optional but Recommended)

The admin portal can work with just Firestore, but for production use with audit logging:

```bash
cd backend
npm install
node server.js
```

The server will run on `http://localhost:5000`

### 4. Access Admin Portal

Open in browser: `frontend/admin.html`

Or if using Python server:
```bash
cd frontend
python -m http.server 8000
```
Then visit: `http://localhost:8000/admin.html`

## How It Works

### User Registration Flow
1. User signs up via `register.html`
2. A Firestore document is created with `approved: false`
3. User is redirected to login page
4. User cannot log in until admin approves them

### Admin Approval Flow
1. Admin logs into admin portal
2. Admin sees real-time list of all users
3. Admin can approve or suspend users
4. Backend endpoint logs the action in `audit_logs` collection
5. Approved users can now log in

### User Login Flow
1. User enters credentials
2. System checks Firestore for `approved: true`
3. If not approved, user is logged out with message
4. If approved, user proceeds to app

## Admin Portal Features

### Dashboard Stats
- **Total Users**: All registered users
- **Approved Users**: Users who can access the app
- **Pending Approval**: Users waiting for approval

### User Management
- View all users with their status
- See when each user was created
- Approve pending users
- Suspend existing users
- Real-time updates (no page refresh needed)

### Security
- Only the configured admin email can access the portal
- All actions require authentication
- Backend validates admin status before processing
- Audit logs track all approve/suspend actions

## Troubleshooting

### "Access denied: You are not authorized as admin"
- Make sure you've updated `ADMIN_EMAIL` in both files
- Make sure you're logging in with that exact email
- Email comparison is case-insensitive

### "User profile not found"
- Create the user document in Firestore manually
- Make sure the document ID matches your Firebase UID

### Users list is empty
- No users have registered yet
- Check Firestore console to verify `users` collection exists

### Backend not working
- The portal will fall back to direct Firestore updates
- Check browser console for error messages
- Make sure backend server is running on port 5000

### Real-time updates not working
- Check browser console for Firebase errors
- Verify Firestore rules allow reading the `users` collection

## Firestore Security Rules

Add these rules to allow admin to read all users:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
    
    // Cards collection
    match /cards/{cardId} {
      allow read, write: if request.auth != null && 
                           resource.data.user_id == request.auth.uid;
    }
    
    // Audit logs (admin only - enforced in backend)
    match /audit_logs/{logId} {
      allow read: if request.auth != null;
      allow write: if false; // Only backend can write
    }
  }
}
```

## Admin Email Configuration

**Important**: Update the admin email in BOTH locations before testing!

1. `frontend/assets/js/admin.js` → Line 20
2. `backend/server.js` → Line 42

## Testing Checklist

- [ ] Updated admin email in both files
- [ ] Created admin user in Firebase Auth
- [ ] Created admin user document in Firestore with `approved: true`
- [ ] Can log into admin portal
- [ ] Can see user count statistics
- [ ] Can see list of users
- [ ] Can approve a test user
- [ ] Can suspend a test user
- [ ] Test user cannot log in when suspended
- [ ] Test user can log in after approval

## Production Notes

When deploying to production:
1. Change backend URL from `localhost:5000` to your production server
2. Enable HTTPS for all connections
3. Set up proper Firebase security rules
4. Consider using environment variables for admin email
5. Set up monitoring for audit logs
6. Regularly backup Firestore data
