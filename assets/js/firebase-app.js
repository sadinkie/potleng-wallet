// Import Firebase modules
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, where, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Firebase configuration - REPLACE WITH YOUR FIREBASE CONFIG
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

// Check authentication state
let currentUser = null;
onAuthStateChanged(auth, (user) => {
  if (user) {
    currentUser = user;
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userEmail', user.email);
    localStorage.setItem('userId', user.uid);
    
    // Load user's cards from Firestore
    loadCardsFromFirestore();
  } else {
    // Not logged in, redirect to login page
    window.location.href = 'login.html';
  }
});

// DOM Elements
const cardsContainer = document.getElementById("cards-container");
const typeSelect = document.getElementById("type");
const bankFields = document.getElementById("bank-fields");

const pType = document.getElementById("p-type");
const pName = document.getElementById("p-name");
const pNumber = document.getElementById("p-number");
const pExpiry = document.getElementById("p-expiry");
const cardLogo = document.getElementById("card-logo");

const nameInput = document.getElementById("card_name");
const numberInput = document.getElementById("card_number");
const expiryInput = document.getElementById("expiry");

let currentCards = [];

// Detect card type dynamically
function detectCardType(number){
  if(!number) return "unknown";
  number = number.replace(/\s+/g,"");
  if(/^4/.test(number)) return "visa";
  if(/^5[1-5]/.test(number)) return "mastercard";
  if(/^3[47]/.test(number)) return "amex";
  if(/^6/.test(number)) return "discover";
  return "unknown";
}

function labelForType(t){ return ({id:"ID", license:"License", store:"Store Card", bank:"Bank Card", membership:"Membership"}[t]) || t || "—"; }
function defaultNameForType(t){ return labelForType(t); }

// Update live preview card
function updatePreview() {
  const nickname = document.getElementById('nickname').value || '—';
  const type = document.getElementById('type').value || '—';
  const name = document.getElementById('card_name')?.value || '—';
  const number = document.getElementById('card_number')?.value || '—';
  const expiry = document.getElementById('expiry')?.value || '—';

  document.getElementById('p-nickname').textContent = nickname;
  document.getElementById('p-type').textContent = labelForType(type);
  document.getElementById('p-name').textContent = name;
  document.getElementById('p-number').textContent = number;
  document.getElementById('p-expiry').textContent = expiry;

  // Render barcode if number exists
  if (number && number !== '—' && typeof JsBarcode !== 'undefined') {
    try {
      JsBarcode("#preview-barcode", number, {format: "CODE128", width:2, height:40, displayValue:false});
    } catch(e) {
      console.log("Barcode generation skipped:", e.message);
    }
  } else {
    document.getElementById('preview-barcode').innerHTML = '';
  }
}

// Listen to input changes
['nickname','type','card_name','card_number','expiry'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', updatePreview);
});

// Show/hide fields depending on type
window.showCategory = function(cat){
  if (cat) {
    typeSelect.value = cat;
  } else {
    cat = typeSelect.value;
  }
  
  // Show bank fields only for bank cards
  bankFields.style.display = cat === "bank" ? "block" : "none";
  // Show barcode scanner/buttons only for non-bank cards
  barcodeScanner.style.display = cat !== "bank" ? "block" : "none";
  
  // Filter and render cards by category
  renderCards(cat);
  updatePreview();
}

// Load cards from Firestore
async function loadCardsFromFirestore() {
  if (!currentUser) return;
  
  try {
    const q = query(collection(db, 'cards'), where('user_id', '==', currentUser.uid));
    const querySnapshot = await getDocs(q);
    
    currentCards = [];
    querySnapshot.forEach((doc) => {
      currentCards.push({
        firestoreId: doc.id,
        ...doc.data()
      });
    });
    
    renderCards();
  } catch (error) {
    console.error("Error loading cards:", error);
    alert("Failed to load cards. Please refresh the page.");
  }
}

// Save card to Firestore
async function saveCardToFirestore(cardData) {
  if (!currentUser) {
    alert("You must be logged in to add cards.");
    return null;
  }
  
  try {
    const cardToSave = {
      ...cardData,
      user_id: currentUser.uid,
      created_at: serverTimestamp()
    };
    
    const docRef = await addDoc(collection(db, 'cards'), cardToSave);
    return docRef.id;
  } catch (error) {
    console.error("Error saving card:", error);
    alert("Failed to save card. Please try again.");
    return null;
  }
}

// Delete card from Firestore
async function deleteCardFromFirestore(firestoreId) {
  if (!currentUser) return false;
  
  try {
    await deleteDoc(doc(db, 'cards', firestoreId));
    return true;
  } catch (error) {
    console.error("Error deleting card:", error);
    alert("Failed to delete card. Please try again.");
    return false;
  }
}

// Handle card form submit
document.getElementById("add-card-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const type = typeSelect.value;
  let name = nameInput.value;
  let number = numberInput.value || barcodeResult.textContent;
  let expiry = expiryInput.value || "";
  
  if(!type || (!number && !barcodeResult.textContent)){ 
    alert("Please fill in all required fields!"); 
    return; 
  }
  
  if(!name) name = defaultNameForType(type);

  const nickname = document.getElementById('nickname').value;
  
  const newCardData = {
    type, 
    name, 
    number, 
    expiry, 
    nickname
  };
  
  // Save to Firestore
  const firestoreId = await saveCardToFirestore(newCardData);
  
  if (firestoreId) {
    // Add to local array with Firestore ID
    const newCard = {
      firestoreId,
      ...newCardData
    };
    currentCards.push(newCard);
    
    // Render cards
    renderCards(type);
    
    // Reset form
    document.getElementById('add-card-form').reset();
    nameInput.value = ""; 
    numberInput.value = ""; 
    expiryInput.value = ""; 
    barcodeResult.textContent = "";
    updatePreview();
    
    alert("Card added successfully!");
  }
});

function renderCard(card, index) {
  const cardType = card.type === "bank" ? detectCardType(card.number) : "";
  const logo = card.type === "bank" 
    ? `../assets/img/${cardType}.png` 
    : "../assets/img/card-placeholder.png";
  
  return `
    <div class="card" data-index="${index}">
      <button class="delete-card-btn" onclick="deleteCard(${index})" style="position:absolute;top:10px;right:10px;background:rgba(255,0,0,0.8);color:white;border:none;border-radius:50%;width:30px;height:30px;cursor:pointer;font-size:18px;line-height:1;">×</button>
      <img src="${logo}" class="logo" onerror="this.src='../assets/img/card-placeholder.png'" />
      <div style="font-size:1.1rem;font-weight:600;margin-bottom:2px;">Nickname: ${card.nickname || '—'}</div>
      <div style="font-size:.98rem;margin-bottom:2px;">Type: ${labelForType(card.type)}</div>
      <div style="font-size:.98rem;margin-bottom:2px;">Name: ${card.name || '—'}</div>
      <div style="font-size:.98rem;margin-bottom:2px;">Number: ${card.number || '—'}</div>
      <svg class="card-barcode-${index}"></svg>
      <div style="font-size:.9rem;color:#a5b4fc;margin-top:6px;">${card.expiry || ''}</div>
    </div>
  `;
}

function renderCards(filterType = null) {
  cardsContainer.innerHTML = "";
  
  let cardsToRender = currentCards;
  if (filterType) {
    cardsToRender = currentCards.filter(c => c.type === filterType);
  }
  
  cardsToRender.forEach((card, i) => {
    const div = document.createElement("div");
    div.innerHTML = renderCard(card, i);
    cardsContainer.appendChild(div.firstElementChild);
  });

  // Render barcode for each card
  if (typeof JsBarcode !== 'undefined') {
    cardsToRender.forEach((card, i) => {
      const svg = document.querySelector(`.card-barcode-${i}`);
      if (svg && card.number) {
        try {
          JsBarcode(svg, card.number, { format: "CODE128", width: 2, height: 32, displayValue: false });
        } catch(e) {
          console.log("Barcode generation skipped for card:", e.message);
        }
      }
    });
  }
}

// Delete card function
window.deleteCard = async function(index) {
  if (!confirm("Are you sure you want to delete this card?")) {
    return;
  }
  
  const card = currentCards[index];
  if (card.firestoreId) {
    const success = await deleteCardFromFirestore(card.firestoreId);
    if (success) {
      currentCards.splice(index, 1);
      renderCards();
      alert("Card deleted successfully!");
    }
  } else {
    currentCards.splice(index, 1);
    renderCards();
  }
}

// Search functionality
window.searchCards = function() {
  const q = document.getElementById("search").value.toLowerCase();
  const filtered = currentCards.filter(c =>
    (c.name && c.name.toLowerCase().includes(q)) ||
    (c.nickname && c.nickname.toLowerCase().includes(q)) ||
    (c.type && c.type.toLowerCase().includes(q))
  );
  
  cardsContainer.innerHTML = "";
  filtered.forEach((card, i) => {
    const div = document.createElement("div");
    div.innerHTML = renderCard(card, i);
    cardsContainer.appendChild(div.firstElementChild);
  });

  // Render barcode for filtered cards
  if (typeof JsBarcode !== 'undefined') {
    filtered.forEach((card, i) => {
      const svg = document.querySelector(`.card-barcode-${i}`);
      if (svg && card.number) {
        try {
          JsBarcode(svg, card.number, { format: "CODE128", width: 2, height: 32, displayValue: false });
        } catch(e) {
          console.log("Barcode generation skipped:", e.message);
        }
      }
    });
  }
}

// Live card type detection for bank cards
numberInput.addEventListener("input", () => {
  if(typeSelect.value === "bank"){
    updatePreview();
  }
});

// Logout function
window.logout = async function() {
  try {
    await signOut(auth);
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
    localStorage.removeItem('firebaseToken');
    window.location.href = 'login.html';
  } catch (error) {
    console.error("Logout error:", error);
    alert("Failed to logout. Please try again.");
  }
}

// Initialize
typeSelect.addEventListener("change", function() {
  showCategory(this.value);
});

// Set initial category
showCategory(typeSelect.value);

// Show/hide fields depending on type
window.showCategory = function(cat){
  if (cat) {
    typeSelect.value = cat;
  } else {
    cat = typeSelect.value;
  }
  
  // Show bank fields for all card types
  bankFields.style.display = "block";
  
  // Filter and render cards by category
  renderCards(cat);
  updatePreview();
}
