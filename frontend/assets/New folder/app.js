document.getElementById("add-card-form").addEventListener("submit", async e=>{
  e.preventDefault();
  const type = document.getElementById("type").value;
  const name = document.getElementById("card_name").value;
  const number = document.getElementById("card_number").value || document.getElementById("barcode-result").textContent;
  const expiry = document.getElementById("expiry").value;

  if(!type || !number){
    alert("Fill all required fields!");
    return;
  }

  const res = await fetch("http://localhost:5000/cards", {
    method:"POST",
    headers: {
      "Content-Type":"application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ type, name, number, expiry })
  });

  const data = await res.json();
  if(data.error){
    alert(data.error);
  } else {
    // Add new card to local currentCards array
    window.currentCards.push(data);
    renderCards();

    // Update preview
    updatePreview({type: labelForType(type), name, number, expiry});

    // Reset form
    document.getElementById("card_name").value = "";
    document.getElementById("card_number").value = "";
    document.getElementById("expiry").value = "";
    document.getElementById("barcode-result").textContent = "";
  }
});
