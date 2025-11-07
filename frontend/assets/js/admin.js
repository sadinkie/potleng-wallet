// admin.js - Admin Portal for POTLENG
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore, collection, onSnapshot, doc, updateDoc, query, orderBy } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDy4IfPYjtak1UMvRwhQOmH9GQ59DxhDVU",
  authDomain: "potleng-7241b.firebaseapp.com",
  projectId: "potleng-7241b",
  storageBucket: "potleng-7241b.firebasestorage.app",
  messagingSenderId: "735958878111",
  appId: "1:735958878111:web:b0fae4ec431384a2529faa",
  measurementId: "G-VFFSMXDNM9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// IMPORTANT: Change this to your admin email
const ADMIN_EMAIL = "admin@potleng.test";

// Admin login function
async function adminLogin() {
    const email = document.getElementById('admin-email').value;
    const password = document.getElementById('admin-password').value;
    const errorDiv = document.getElementById('login-error');
    
    if (!email || !password) {
        errorDiv.textContent = 'Please enter email and password.';
        return;
    }
    
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log('Login success:', userCredential);
        // Check if user is admin
        if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            document.getElementById('admin-login').style.display = 'none';
            document.getElementById('admin-portal').style.display = 'block';
            loadUsers();
        } else {
            await signOut(auth);
            errorDiv.textContent = 'Access denied: You are not authorized as admin.';
        }
    } catch (error) {
        console.error('Login error:', error);
        errorDiv.textContent = error.message || 'Login failed. Please try again.';
        if (error.code) {
            errorDiv.textContent += ` (Error code: ${error.code})`;
        }
    }
}

// Add event listeners when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Login button
    const loginBtn = document.getElementById('login-btn');
    if (loginBtn) {
        loginBtn.addEventListener('click', adminLogin);
    }
    
    // Enter key on password field
    const passwordField = document.getElementById('admin-password');
    if (passwordField) {
        passwordField.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                adminLogin();
            }
        });
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', adminLogout);
    }
});

// Load users with real-time updates
function loadUsers() {
    const q = query(collection(db, 'users'), orderBy('created_at', 'desc'));
    
    onSnapshot(q, (snapshot) => {
        const userList = document.getElementById('user-list');
        userList.innerHTML = '';
        
        let totalUsers = 0;
        let approvedCount = 0;
        let pendingCount = 0;
        
        snapshot.forEach((docSnap) => {
            const user = docSnap.data();
            const userId = docSnap.id;
            
            totalUsers++;
            if (user.approved) {
                approvedCount++;
            } else {
                pendingCount++;
            }
            
            const userDiv = document.createElement('div');
            userDiv.className = 'user-item';
            userDiv.innerHTML = `
                <div class="user-info">
                    <strong>${user.email || 'No email'}</strong><br>
                    <small>User ID: ${userId}</small><br>
                    <span class="${user.approved ? 'status-approved' : 'status-pending'}">
                        Status: ${user.approved ? 'Approved ✓' : 'Pending Approval ⏳'}
                    </span><br>
                    <small>Created: ${user.created_at ? new Date(user.created_at.toDate()).toLocaleString() : 'N/A'}</small>
                </div>
                <div class="user-actions">
                    <button onclick="approveUser('${userId}', '${user.email}')">
                        ${user.approved ? 'Re-approve' : 'Approve'}
                    </button>
                    <button class="suspend" onclick="suspendUser('${userId}', '${user.email}')">
                        Suspend
                    </button>
                </div>
            `;
            userList.appendChild(userDiv);
        });
        
        // Update stats
        document.getElementById('total-users').textContent = totalUsers;
        document.getElementById('approved-users').textContent = approvedCount;
        document.getElementById('pending-users').textContent = pendingCount;
    }, (error) => {
        console.error('Error loading users:', error);
        document.getElementById('user-list').innerHTML = '<p class="error">Error loading users. Please refresh the page.</p>';
    });
}

// Approve user function
async function approveUser(userId, userEmail) {
    if (!confirm(`Approve user: ${userEmail}?`)) {
        return;
    }
    
    try {
        // In production: call backend endpoint
        const response = await fetch(`http://localhost:5000/api/users/${userId}/approve`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${await auth.currentUser.getIdToken()}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Backend approval failed');
        }
        
        alert(`User ${userEmail} approved successfully!`);
    } catch (error) {
        console.error('Backend call failed, using Firestore directly:', error);
        
        // Fallback: Update directly in Firestore
        try {
            await updateDoc(doc(db, 'users', userId), {
                approved: true,
                approved_at: new Date(),
                approved_by: auth.currentUser.email
            });
            alert(`User ${userEmail} approved successfully!`);
        } catch (firestoreError) {
            console.error('Firestore update error:', firestoreError);
            alert('Failed to approve user. Please try again.');
        }
    }
}

// Suspend user function
async function suspendUser(userId, userEmail) {
    if (!confirm(`Suspend user: ${userEmail}? They will be logged out and unable to access the app.`)) {
        return;
    }
    
    try {
        // In production: call backend endpoint
        const response = await fetch(`http://localhost:5000/api/users/${userId}/suspend`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${await auth.currentUser.getIdToken()}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Backend suspension failed');
        }
        
        alert(`User ${userEmail} suspended successfully!`);
    } catch (error) {
        console.error('Backend call failed, using Firestore directly:', error);
        
        // Fallback: Update directly in Firestore
        try {
            await updateDoc(doc(db, 'users', userId), {
                approved: false,
                suspended_at: new Date(),
                suspended_by: auth.currentUser.email
            });
            alert(`User ${userEmail} suspended successfully!`);
        } catch (firestoreError) {
            console.error('Firestore update error:', firestoreError);
            alert('Failed to suspend user. Please try again.');
        }
    }
}

// Logout function
async function adminLogout() {
    try {
        await signOut(auth);
        document.getElementById('admin-login').style.display = 'block';
        document.getElementById('admin-portal').style.display = 'none';
        document.getElementById('admin-email').value = '';
        document.getElementById('admin-password').value = '';
    } catch (error) {
        console.error('Logout error:', error);
        alert('Failed to logout. Please try again.');
    }
}

// Make functions available globally for inline onclick handlers in dynamically created elements
window.approveUser = approveUser;
window.suspendUser = suspendUser;

