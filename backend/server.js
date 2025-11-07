const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const admin = require("firebase-admin");
const crypto = require("crypto");
const fs = require("fs");

// Initialize Firebase Admin SDK
// Download your service account key from Firebase Console
// Place it in this directory as 'serviceAccountKey.json'

// Check if service account key exists
if (!fs.existsSync("./serviceAccountKey.json")) {
  console.error("\n❌ ERROR: serviceAccountKey.json not found!");
  console.log("\n📋 To get your service account key:");
  console.log("1. Go to https://console.firebase.google.com/");
  console.log("2. Select your project: potleng-7241b");
  console.log("3. Click the gear icon ⚙️ → Project Settings");
  console.log("4. Go to 'Service Accounts' tab");
  console.log("5. Click 'Generate new private key'");
  console.log("6. Save the file as 'serviceAccountKey.json' in the backend folder");
  console.log("\n💡 TIP: You can run the frontend without the backend!");
  console.log("   The frontend uses Firebase directly for authentication and Firestore.\n");
  process.exit(1);
}

const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const AES_KEY = "12345678901234567890123456789012"; // 32 bytes for AES-256

// ---------- Encryption ----------
function encrypt(text){
  if (!text) return text;
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(AES_KEY), Buffer.alloc(16,0));
  let encrypted = cipher.update(text,'utf8','hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

function decrypt(text){
  if (!text) return text;
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(AES_KEY), Buffer.alloc(16,0));
  let decrypted = decipher.update(text,'hex','utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

// ---------- Authentication Middleware ----------
async function authMiddleware(req, res, next){
  const token = req.headers["authorization"];
  if(!token) return res.status(401).json({error:"No token"});
  
  try{
    const decodedToken = await auth.verifyIdToken(token.replace('Bearer ', ''));
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email
    };
    next();
  }catch(e){
    console.error("Auth error:", e);
    res.status(401).json({error:"Invalid token"});
  }
}

// ---------- Admin Middleware ----------
const ADMIN_EMAIL = "your-admin-email@example.com"; // Change this to your admin email

async function adminMiddleware(req, res, next){
  if (req.user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    return res.status(403).json({error: "Forbidden: Admin access only"});
  }
  next();
}

// ---------- User Profile APIs ----------
app.post("/profile", authMiddleware, async (req, res) => {
  try {
    const { full_name } = req.body;
    await db.collection('users').doc(req.user.uid).set({
      full_name,
      email: req.user.email,
      created_at: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    
    res.json({ success: true });
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({ error: "Failed to save profile" });
  }
});

app.get("/profile", authMiddleware, async (req, res) => {
  try {
    const doc = await db.collection('users').doc(req.user.uid).get();
    if (!doc.exists) {
      return res.status(404).json({ error: "Profile not found" });
    }
    res.json(doc.data());
  } catch (error) {
    console.error("Profile fetch error:", error);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// ---------- Card APIs ----------
app.get("/cards", authMiddleware, async (req, res) => {
  try {
    const cardsSnapshot = await db.collection('cards')
      .where('user_id', '==', req.user.uid)
      .get();
    
    const userCards = [];
    cardsSnapshot.forEach(doc => {
      const card = { id: doc.id, ...doc.data() };
      
      // Decrypt sensitive fields for bank cards
      if(card.type === "bank"){
        card.number = decrypt(card.number);
        card.expiry = decrypt(card.expiry);
      }
      
      userCards.push(card);
    });
    
    res.json(userCards);
  } catch (error) {
    console.error("Cards fetch error:", error);
    res.status(500).json({ error: "Failed to fetch cards" });
  }
});

app.post("/cards", authMiddleware, async (req, res) => {
  try {
    let { type, name, number, expiry, nickname } = req.body;
    
    // Encrypt sensitive fields for bank cards
    if(type === "bank"){
      number = encrypt(number);
      expiry = encrypt(expiry);
    }
    
    const newCard = {
      user_id: req.user.uid,
      type,
      name,
      number,
      expiry: expiry || "",
      nickname: nickname || "",
      created_at: admin.firestore.FieldValue.serverTimestamp()
    };
    
    const docRef = await db.collection('cards').add(newCard);
    
    // Return decrypted data
    const responseCard = {
      id: docRef.id,
      ...newCard,
      number: type === "bank" ? decrypt(number) : number,
      expiry: type === "bank" ? decrypt(expiry) : expiry
    };
    
    res.json(responseCard);
  } catch (error) {
    console.error("Card creation error:", error);
    res.status(500).json({ error: "Failed to create card" });
  }
});

app.delete("/cards/:id", authMiddleware, async (req, res) => {
  try {
    const cardId = req.params.id;
    const cardRef = db.collection('cards').doc(cardId);
    const doc = await cardRef.get();
    
    if (!doc.exists) {
      return res.status(404).json({ error: "Card not found" });
    }
    
    // Verify ownership
    if (doc.data().user_id !== req.user.uid) {
      return res.status(403).json({ error: "Unauthorized" });
    }
    
    await cardRef.delete();
    res.json({ success: true });
  } catch (error) {
    console.error("Card deletion error:", error);
    res.status(500).json({ error: "Failed to delete card" });
  }
});

// ---------- Admin User Management APIs ----------

// Approve user
app.post("/api/users/:id/approve", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const userId = req.params.id;
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }
    
    // Update user status
    await userRef.update({
      approved: true,
      approved_at: admin.firestore.FieldValue.serverTimestamp(),
      approved_by: req.user.email
    });
    
    // Log audit trail
    await db.collection('audit_logs').add({
      action: 'USER_APPROVED',
      user_id: userId,
      user_email: userDoc.data().email,
      performed_by: req.user.email,
      performed_by_uid: req.user.uid,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });
    
    console.log(`✅ User ${userDoc.data().email} approved by ${req.user.email}`);
    
    res.json({ 
      success: true, 
      message: `User ${userDoc.data().email} approved successfully` 
    });
  } catch (error) {
    console.error("User approval error:", error);
    res.status(500).json({ error: "Failed to approve user" });
  }
});

// Suspend user
app.post("/api/users/:id/suspend", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const userId = req.params.id;
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }
    
    // Update user status
    await userRef.update({
      approved: false,
      suspended_at: admin.firestore.FieldValue.serverTimestamp(),
      suspended_by: req.user.email
    });
    
    // Log audit trail
    await db.collection('audit_logs').add({
      action: 'USER_SUSPENDED',
      user_id: userId,
      user_email: userDoc.data().email,
      performed_by: req.user.email,
      performed_by_uid: req.user.uid,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    });
    
    console.log(`⛔ User ${userDoc.data().email} suspended by ${req.user.email}`);
    
    res.json({ 
      success: true, 
      message: `User ${userDoc.data().email} suspended successfully` 
    });
  } catch (error) {
    console.error("User suspension error:", error);
    res.status(500).json({ error: "Failed to suspend user" });
  }
});

// Get all users (admin only)
app.get("/api/users", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const usersSnapshot = await db.collection('users')
      .orderBy('created_at', 'desc')
      .get();
    
    const users = [];
    usersSnapshot.forEach(doc => {
      users.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    res.json(users);
  } catch (error) {
    console.error("Users fetch error:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// Get audit logs (admin only)
app.get("/api/audit-logs", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const logsSnapshot = await db.collection('audit_logs')
      .orderBy('timestamp', 'desc')
      .limit(100)
      .get();
    
    const logs = [];
    logsSnapshot.forEach(doc => {
      logs.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    res.json(logs);
  } catch (error) {
    console.error("Audit logs fetch error:", error);
    res.status(500).json({ error: "Failed to fetch audit logs" });
  }
});

// ---------- Server ----------
app.listen(5000,()=>console.log("Server running on http://localhost:5000"));
