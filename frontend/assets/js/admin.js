// admin.js - Admin Portal for POTLENG
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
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
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;
    const debugPanel = document.getElementById('debugPanel');
    function showDebug(msg) {
        debugPanel.innerText = msg;
        debugPanel.style.display = 'block';
    }
    function hideDebug() {
        debugPanel.innerText = '';
        debugPanel.style.display = 'none';
    }
    if (!email || !password) {
        showDebug('Please enter email and password.');
        return;
    }
    showDebug('Attempting login...');
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        showDebug('Login successful!');
        setTimeout(hideDebug, 1500);
        document.getElementById('adminLoginForm').style.display = 'none';
        document.getElementById('dashboard').style.display = '';
        loadUsers();
    } catch (error) {
        let msg = 'Login failed: ' + error.message;
        if (error.code === 'auth/user-not-found') {
            msg += '\nHint: Admin user does not exist. Please create admin@potleng.test in Firebase Auth.';
        } else if (error.code === 'auth/wrong-password') {
            msg += '\nHint: Incorrect password.';
        } else if (error.code === 'auth/network-request-failed') {
            msg += '\nHint: Network error. Check your internet connection.';
        }
        showDebug(msg);
    }
}

// Auto toggle UI based on auth state
onAuthStateChanged(auth, (user) => {
    const form = document.getElementById('adminLoginForm');
    const dash = document.getElementById('dashboard');
    if (user && user.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        if (form) form.style.display = 'none';
        if (dash) dash.style.display = '';
        if (dash && !dash.__loaded) {
            loadUsers();
            dash.__loaded = true;
        }
    } else {
        if (form) form.style.display = '';
        if (dash) dash.style.display = 'none';
    }
});

// Wire up buttons immediately (module executes after DOM parse)
(function bindAdminUI(){
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn && !loginBtn.__bound) {
        loginBtn.addEventListener('click', function(e){ e.preventDefault(); adminLogin(); });
        loginBtn.__bound = true;
    }
    const passwordField = document.getElementById('adminPassword');
    if (passwordField && !passwordField.__bound) {
        passwordField.addEventListener('keypress', function(e){ if (e.key==='Enter') adminLogin(); });
        passwordField.__bound = true;
    }
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn && !logoutBtn.__bound) {
        logoutBtn.addEventListener('click', adminLogout);
        logoutBtn.__bound = true;
    }
})();

// Safety: if dynamic loads reorder DOM, retry once shortly
setTimeout(() => {
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn && !loginBtn.__bound) {
        loginBtn.addEventListener('click', function(e){ e.preventDefault(); adminLogin(); });
        loginBtn.__bound = true;
    }
}, 300);

// Load users with real-time updates
function loadUsers() {
    const q = query(collection(db, 'users'), orderBy('created_at', 'desc'));
    onSnapshot(q, (snapshot) => {
        const userList = document.getElementById('user-list');
        userList.innerHTML = '';
        let totalUsers = 0;
        let loggedInCount = 0;
        snapshot.forEach((docSnap) => {
            const user = docSnap.data();
            const userId = docSnap.id;
            totalUsers++;
            if (user.last_login) {
                loggedInCount++;
            }
            const userDiv = document.createElement('div');
            userDiv.className = 'user-item';
            userDiv.innerHTML = `
                <div class="user-info">
                    <strong>${user.email || 'No email'}</strong><br>
                    <small>User ID: ${userId}</small><br>
                    <span class="${user.last_login ? 'status-approved' : 'status-pending'}">
                        ${user.last_login ? 'Logged In' : 'Never Logged In'}
                    </span><br>
                    <small>Created: ${user.created_at ? new Date(user.created_at.toDate()).toLocaleString() : 'N/A'}</small>
                    ${user.last_login ? `<br><small>Last Login: ${new Date(user.last_login.toDate()).toLocaleString()}</small>` : ''}
                </div>
            `;
            userList.appendChild(userDiv);
        });
        document.getElementById('total-users').textContent = totalUsers;
        document.getElementById('approved-users').textContent = loggedInCount;
        document.getElementById('pending-users').textContent = totalUsers - loggedInCount;
    }, (error) => {
        document.getElementById('user-list').innerHTML = '<p class="error">Error loading users. Please refresh the page.</p>';
    });
}

// Logout function
async function adminLogout() {
    try {
        await signOut(auth);
        const form = document.getElementById('adminLoginForm');
        const dash = document.getElementById('dashboard');
        if (form) form.style.display = '';
        if (dash) dash.style.display = 'none';
        const emailField = document.getElementById('adminEmail');
        const passField = document.getElementById('adminPassword');
        if (emailField) emailField.value = '';
        if (passField) passField.value = '';
    } catch (error) {
        console.error('Logout error:', error);
        alert('Failed to logout. Please try again.');
    }
}

