# Admin Portal Testing Instructions

## Quick Start Testing

### 1. Update Admin Email First!

Before testing, update your admin email in **TWO** files:

**File 1: `frontend/assets/js/admin.js`**
```javascript
// Line 20
const ADMIN_EMAIL = "your-admin-email@example.com";
```

**File 2: `backend/server.js`**
```javascript
// Line 42
const ADMIN_EMAIL = "your-admin-email@example.com";
```

Change both to your actual admin email (e.g., "john.mokoena@example.com").

### 2. Create Test Admin User in Firebase

1. Go to: https://console.firebase.google.com/project/potleng-7241b/authentication/users
2. Click "Add user"
3. Enter your admin email and a password
4. Click "Add user"
5. Copy the User UID (you'll need this)

### 3. Create Admin User Document in Firestore

1. Go to: https://console.firebase.google.com/project/potleng-7241b/firestore
2. Click on the `users` collection (create it if it doesn't exist)
3. Click "Add document"
4. Document ID: Paste the User UID from step 2
5. Add these fields:
   - `email` (string): your admin email
   - `full_name` (string): Your Name
   - `approved` (boolean): true
   - `created_at` (timestamp): Click "Set to current time"
6. Click "Save"

### 4. Test the Admin Portal

The admin portal is already running at: http://localhost:8000/admin.html

**Test Steps:**

#### A. Login Test
1. Enter your admin email and password
2. Click "Login"
3. You should see the admin dashboard with stats

#### B. Create Test Users
1. Open a new tab: http://localhost:8000/register.html
2. Register a test user (e.g., "test@example.com")
3. Complete registration
4. Go back to admin portal tab
5. You should see the new user appear automatically (real-time!)

#### C. Approve User Test
1. Find the test user in the list (should show "Pending Approval")
2. Click the "Approve" button
3. Confirm the action
4. Status should change to "Approved ✓"
5. Approved count should increase by 1

#### D. Test User Login (Approved)
1. Open http://localhost:8000/login.html
2. Login with the test user credentials
3. Should successfully log in and see the main app

#### E. Suspend User Test
1. Go back to admin portal
2. Click "Suspend" on the test user
3. Confirm the action
4. Status should change to "Pending Approval"
5. Pending count should increase, Approved count should decrease

#### F. Test User Login (Suspended)
1. Refresh the main app (or try to login again)
2. User should be logged out
3. Try to login with test user
4. Should see: "Your account is pending admin approval"

### 5. Check User Counts

The admin portal shows three key metrics:
- **Total Users**: Should match number of registered users
- **Approved Users**: Users who can access the app
- **Pending Approval**: Users waiting for your approval

### 6. Features to Verify

- [x] Admin can login with configured email only
- [x] Non-admin emails are rejected
- [x] User list displays in real-time
- [x] New registrations appear automatically
- [x] Approve button works and updates status
- [x] Suspend button works and updates status
- [x] User counts update automatically
- [x] Approved users can login
- [x] Suspended users cannot login
- [x] UI is responsive and styled

### 7. Multiple Admin Tests

To thoroughly test the admin portal, try:

**Test 1: Multiple User Registrations**
- Register 3-5 test users
- Verify all appear in admin portal
- Check that Total Users count is correct

**Test 2: Bulk Approvals**
- Approve all pending users one by one
- Verify each status changes correctly
- Check that counts update after each approval

**Test 3: Mixed Actions**
- Approve some users
- Suspend some approved users
- Verify counts are accurate

**Test 4: Real-time Updates**
- Keep admin portal open
- In another tab, register a new user
- Admin portal should show new user immediately

**Test 5: Login Blocking**
- Create user, don't approve
- Try to login with that user
- Should be blocked with message

**Test 6: Re-approval**
- Suspend a user
- Click Approve again
- Should work and re-approve the user

### 8. Backend Integration (Optional)

If you set up the backend server with serviceAccountKey.json:

1. Backend runs on: http://localhost:5000
2. Approve/suspend actions create audit logs
3. Check Firestore `audit_logs` collection after actions
4. Each log should show:
   - Action type (USER_APPROVED or USER_SUSPENDED)
   - User email
   - Admin who performed action
   - Timestamp

### 9. Troubleshooting

**Admin portal shows blank page:**
- Check browser console (F12) for errors
- Verify Firebase config is correct
- Make sure you're using http://localhost:8000 not file://

**Cannot login as admin:**
- Double-check admin email in admin.js matches your login email
- Verify admin user exists in Firebase Auth
- Check that admin user document exists in Firestore with approved: true

**Users list is empty:**
- No users have registered yet
- Register a test user to populate the list

**Approve/Suspend not working:**
- Check browser console for errors
- Backend might not be running (portal will use Firestore directly)
- Check Firestore rules allow reads/writes

**Counts not updating:**
- Hard refresh the page (Ctrl+F5)
- Check browser console for Firebase errors

### 10. Current Status

✅ Admin portal is running at: http://localhost:8000/admin.html
✅ Frontend server is active
✅ All files are updated with proper Firebase SDK imports
✅ Real-time listeners are configured
✅ User approval/suspension logic is implemented
✅ Fallback to Firestore if backend is unavailable

**Next Steps:**
1. Update ADMIN_EMAIL in both files
2. Create admin user in Firebase
3. Login and test!

## Example Admin Email Setup

If your admin email is "john.mokoena@example.com":

**File: frontend/assets/js/admin.js**
```javascript
const ADMIN_EMAIL = "john.mokoena@example.com";
```

**File: backend/server.js**
```javascript
const ADMIN_EMAIL = "john.mokoena@example.com";
```

Save both files after making changes!
