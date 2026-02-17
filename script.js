// ─────────────────────────────────────────────────────────────
//  Contact Manager - script.js
// ─────────────────────────────────────────────────────────────

// ── Step 1: Load contacts from localStorage on page load ─────
// JSON.parse converts the saved string back into an array.
// If nothing saved yet, start with empty array.
var contacts = JSON.parse(localStorage.getItem("contacts")) || [];

// Tracks which card is currently being dragged
var dragIndex = null;


// ── Step 2: Save contacts array to localStorage ──────────────
// JSON.stringify converts the array into a string for storage.
function saveToLocalStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}


// ── Step 3: Validate inputs — all 3 fields must be filled ────
function validateInputs(name, email, phone) {
  if (name === "" || email === "" || phone === "") {
    document.getElementById("errorMsg").innerText = "⚠️ All fields are required!";
    return false;
  }
  document.getElementById("errorMsg").innerText = "";
  return true;
}


// ── Step 4: Clear the form back to default state ─────────────
function clearForm() {
  document.getElementById("name").value        = "";
  document.getElementById("email").value       = "";
  document.getElementById("phone").value       = "";
  document.getElementById("editIndex").value   = "-1";
  document.getElementById("submitBtn").innerText = "➕ Add Contact";
  document.getElementById("formTitle").innerText = "Add New Contact";
  document.getElementById("errorMsg").innerText  = "";
}


// ── Step 5: Add a new contact OR update an existing one ──────
function addOrUpdateContact() {
  var name  = document.getElementById("name").value.trim();
  var email = document.getElementById("email").value.trim();
  var phone = document.getElementById("phone").value.trim();

  // Stop here if validation fails
  if (!validateInputs(name, email, phone)) return;

  var editIndex = parseInt(document.getElementById("editIndex").value);

  if (editIndex === -1) {
    // New contact — push to array
    contacts.push({ name: name, email: email, phone: phone });
  } else {
    // Editing existing — update at that index
    contacts[editIndex].name  = name;
    contacts[editIndex].email = email;
    contacts[editIndex].phone = phone;
  }

  saveToLocalStorage();
  clearForm();
  renderContacts();
}


// ── Step 6: Delete a contact by its index ───────────────────
// splice(index, 1) removes exactly 1 item from the array
function deleteContact(index) {
  contacts.splice(index, 1);
  saveToLocalStorage();
  renderContacts();
}


// ── Step 7: Load a contact into the form for editing ─────────
function editContact(index) {
  document.getElementById("name").value  = contacts[index].name;
  document.getElementById("email").value = contacts[index].email;
  document.getElementById("phone").value = contacts[index].phone;

  // Store the index so submit knows to update, not add
  document.getElementById("editIndex").value     = index;
  document.getElementById("submitBtn").innerText = "✔ Update Contact";
  document.getElementById("formTitle").innerText = "Edit Contact";

  // Scroll to top so user can see the form
  window.scrollTo({ top: 0, behavior: "smooth" });
}


// ── Step 8: Get the first letter of a name for the avatar ────
function getInitial(name) {
  return name.charAt(0).toUpperCase();
}


// ── Step 9: Render all contacts to the page ──────────────────
function renderContacts() {
  var container = document.getElementById("contactList");
  container.innerHTML = "";

  // Read search bar value (lowercase for case-insensitive match)
  var searchText = document.getElementById("searchInput").value.toLowerCase();

  // Filter contacts by name or email
  var filtered = [];
  for (var i = 0; i < contacts.length; i++) {
    var nameMatch  = contacts[i].name.toLowerCase().includes(searchText);
    var emailMatch = contacts[i].email.toLowerCase().includes(searchText);
    if (nameMatch || emailMatch) {
      filtered.push({ contact: contacts[i], realIndex: i });
    }
  }

  // ── List header with count badge ──
  var headerDiv = document.createElement("div");
  headerDiv.className = "list-header";
  headerDiv.innerHTML =
    "<h2>Your Contacts</h2>" +
    "<span class='count-badge'>" + contacts.length + " total</span>";
  container.appendChild(headerDiv);

  // ── Empty state ──
  if (filtered.length === 0) {
    var empty = document.createElement("div");
    empty.className = "no-contacts";
    if (contacts.length === 0) {
      empty.innerHTML = "<span>📭</span>No contacts yet. Add one above!";
    } else {
      empty.innerHTML = "<span>🔍</span>No contacts match your search.";
    }
    container.appendChild(empty);
    return;
  }

  // ── Build a card for each filtered contact ──
  for (var j = 0; j < filtered.length; j++) {
    var item      = filtered[j];
    var c         = item.contact;
    var realIndex = item.realIndex;

    var card = document.createElement("div");
    card.className = "contact-card";
    card.setAttribute("draggable", "true");
    card.setAttribute("data-index", realIndex);

    // Left side: avatar + info
    var cardLeft = document.createElement("div");
    cardLeft.className = "card-left";

    var avatar = document.createElement("div");
    avatar.className   = "avatar";
    avatar.innerText   = getInitial(c.name);

    var info = document.createElement("div");
    info.innerHTML =
      "<p class='contact-name'>"   + c.name  + "</p>" +
      "<p class='contact-detail'>✉️ " + c.email + "</p>" +
      "<p class='contact-detail'>📞 " + c.phone + "</p>";

    cardLeft.appendChild(avatar);
    cardLeft.appendChild(info);

    // Right side: Edit + Delete buttons
    var buttons = document.createElement("div");
    buttons.className = "card-buttons";

    var editBtn = document.createElement("button");
    editBtn.className = "btn-edit";
    editBtn.innerText = "✏️ Edit";
    // Closure to capture the correct index for each button
    editBtn.onclick = (function(idx) {
      return function() { editContact(idx); };
    })(realIndex);

    var deleteBtn = document.createElement("button");
    deleteBtn.className = "btn-delete";
    deleteBtn.innerText = "🗑️ Delete";
    deleteBtn.onclick = (function(idx) {
      return function() { deleteContact(idx); };
    })(realIndex);

    buttons.appendChild(editBtn);
    buttons.appendChild(deleteBtn);

    card.appendChild(cardLeft);
    card.appendChild(buttons);

    // Attach drag-and-drop events
    addDragEvents(card);

    container.appendChild(card);
  }
}


// ── Step 10: Drag-and-Drop reordering ────────────────────────
// dragstart → save which card we picked up (dragIndex)
// drop      → swap that card with the one we dropped onto
function addDragEvents(card) {

  card.addEventListener("dragstart", function () {
    dragIndex = parseInt(card.getAttribute("data-index"));
    card.classList.add("dragging");
  });

  card.addEventListener("dragend", function () {
    card.classList.remove("dragging");
  });

  card.addEventListener("dragover", function (e) {
    e.preventDefault(); // Must prevent default to allow drop
  });

  card.addEventListener("drop", function () {
    var dropIndex = parseInt(card.getAttribute("data-index"));
    if (dragIndex === null || dragIndex === dropIndex) return;

    // Swap the two contacts in the array
    var temp            = contacts[dragIndex];
    contacts[dragIndex] = contacts[dropIndex];
    contacts[dropIndex] = temp;

    saveToLocalStorage();
    renderContacts();
  });
}


// ── Initial render when page first loads ─────────────────────
renderContacts();