const cardsContainer = document.getElementById("cards-container");
const typeSelect = document.getElementById("type");
const bankFields = document.getElementById("bank-fields");
const barcodeScanner = document.getElementById("barcode-scanner");
const barcodeResult = document.getElementById("barcode-result");
const startBtn = document.getElementById("start-scan");
const stopBtn = document.getElementById("stop-scan");

const pType = document.getElementById("p-type");
const pName = document.getElementById("p-name");
const pNumber = document.getElementById("p-number");
const pExpiry = document.getElementById("p-expiry");
const cardLogo = document.getElementById("card-logo");

const nameInput = document.getElementById("card_name");
const numberInput = document.getElementById("card_number");
const expiryInput = document.getElementById("expiry");

let currentCards = [];
let scanning = false;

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

function labelForType(t){ return ({id:"ID", license:"License", store:"Store Card", bank:"Bank Card"}[t]) || t || "—"; }
function defaultNameForType(t){ return labelForType(t); }

// Update live preview card
function updatePreview() {
  const nickname = document.getElementById('nickname').value || '—';
  const type = document.getElementById('type').value || '—';
  const name = document.getElementById('card_name')?.value || '—';
  const number = document.getElementById('card_number')?.value || '—';
  const expiry = document.getElementById('expiry')?.value || '—';

  document.getElementById('p-nickname').textContent = nickname;
  document.getElementById('p-type').textContent = type;
  document.getElementById('p-name').textContent = name;
  document.getElementById('p-number').textContent = number;
  document.getElementById('p-expiry').textContent = expiry;

  // Render barcode if number exists
  if (number && number !== '—') {
    JsBarcode("#preview-barcode", number, {format: "CODE128", width:2, height:40, displayValue:false});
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
function showCategory(cat){
  typeSelect.value = cat;
  // Show bank fields only for bank cards
  bankFields.style.display = cat === "bank" ? "block" : "none";
  // Show barcode scanner/buttons only for non-bank cards
  barcodeScanner.style.display = cat !== "bank" ? "block" : "none";
  updatePreview();
}

// Handle card form submit
document.getElementById("add-card-form").addEventListener("submit",e=>{
  e.preventDefault();
  const type = typeSelect.value;
  let name = nameInput.value;
  let number = numberInput.value || barcodeResult.textContent;
  let expiry = expiryInput.value || "";
  if(!type || (!number && !barcodeResult.textContent)){ alert("Fill required fields!"); return; }
  if(!name) name = defaultNameForType(type);

  const nickname = document.getElementById('nickname').value;
  const newCard = {id:currentCards.length+1, type, name, number, expiry, nickname};
  currentCards.push(newCard);
  renderCards();
  updatePreview({type:labelForType(type),name,number,expiry});

  // Reset form
  nameInput.value = ""; numberInput.value = ""; expiryInput.value = ""; barcodeResult.textContent="";
});

function renderCard(card) {
  return `
    <div class="card">
      <img src="${card.logo || '../assets/img/card-placeholder.png'}" class="logo"/>
      <div style="font-size:1.1rem;font-weight:600;margin-bottom:2px;">Nickname: ${card.nickname || '—'}</div>
      <div style="font-size:.98rem;margin-bottom:2px;">Name: ${card.name || '—'}</div>
      <div style="font-size:.98rem;margin-bottom:2px;">Number: ${card.number || '—'}</div>
      <svg class="card-barcode"></svg>
      <div style="font-size:.9rem;color:#a5b4fc;margin-top:6px;">${card.expiry || ''}</div>
    </div>
  `;
}

function renderCards() {
  cardsContainer.innerHTML = "";
  currentCards.forEach((card, i) => {
    const cardType = card.type === "bank" ? detectCardType(card.number) : "";
    card.logo = card.type === "bank"
      ? `../assets/img/${cardType}.png`
      : "../assets/img/card-placeholder.png";
    const div = document.createElement("div");
    div.innerHTML = renderCard(card);
    cardsContainer.appendChild(div.firstElementChild);
  });

  // Render barcode for each card
  document.querySelectorAll('.card').forEach((el, i) => {
    const svg = el.querySelector('.card-barcode');
    if (svg && currentCards[i].number) {
      JsBarcode(svg, currentCards[i].number, { format: "CODE128", width: 2, height: 32, displayValue: false });
    }
  });
}

// Search functionality
function searchCards() {
  const q = document.getElementById("search").value.toLowerCase();
  const filtered = currentCards.filter(c =>
    (c.name && c.name.toLowerCase().includes(q)) ||
    (c.nickname && c.nickname.toLowerCase().includes(q))
  );
  cardsContainer.innerHTML = "";
  filtered.forEach((card, i) => {
    const cardType = card.type === "bank" ? detectCardType(card.number) : "";
    card.logo = card.type === "bank"
      ? `../assets/img/${cardType}.png`
      : "../assets/img/card-placeholder.png";
    const div = document.createElement("div");
    div.innerHTML = renderCard(card);
    cardsContainer.appendChild(div.firstElementChild);
  });

  // Render barcode for each card in search results
  document.querySelectorAll('.card').forEach((el, i) => {
    const svg = el.querySelector('.card-barcode');
    if (svg && filtered[i].number) {
      JsBarcode(svg, filtered[i].number, { format: "CODE128", width: 2, height: 32, displayValue: false });
    }
  });
}

// Live card type detection for bank cards
numberInput.addEventListener("input",()=>{
  if(typeSelect.value==="bank"){
    updatePreview({type:"Bank Card",name:nameInput.value,number:numberInput.value,expiry:expiryInput.value});
  }
});

// Barcode scanner
startBtn.addEventListener("click",()=>{
  scanning = true;
  startBtn.disabled=true; stopBtn.disabled=false;
  Quagga.init({
    inputStream: { name: "Live", type: "LiveStream", target: document.querySelector('#scanner-container'), constraints:{ facingMode:"environment" } },
    decoder: { readers:["code_128_reader","ean_reader","code_39_reader"] }
  },err=>{
    if(err){ console.error(err); return; }
    Quagga.start();
  });

  Quagga.onDetected(d=>{
    barcodeResult.textContent = d.codeResult.code;
    numberInput.value = d.codeResult.code;
    updatePreview();
    alert("Scanned card number: " + d.codeResult.code); // Optional for user feedback
  });
});

stopBtn.addEventListener("click",()=>{
  scanning=false;
  startBtn.disabled=false; stopBtn.disabled=true;
  Quagga.stop();
});

function getCurrentUser() {
  // For demo, use email from login (replace with your auth logic)
  return localStorage.getItem("currentUserEmail") || "guest";
}

function loadCards() {
  const user = getCurrentUser();
  const data = localStorage.getItem("cards_" + user);
  currentCards = data ? JSON.parse(data) : [];
}

function saveCards() {
  const user = getCurrentUser();
  localStorage.setItem("cards_" + user, JSON.stringify(currentCards));
}

typeSelect.addEventListener("change", function() {
  showCategory(this.value);
});

showCategory(typeSelect.value);
