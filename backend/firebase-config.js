// Firebase Configuration
// Replace these values with your actual Firebase project configuration
// Get this from Firebase Console > Project Settings > Your Apps > Firebase SDK snippet

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// For frontend use (browser)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = firebaseConfig;
}
