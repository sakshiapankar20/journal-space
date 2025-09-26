let entries = JSON.parse(localStorage.getItem("entries")) || [];
let editingIndex = null;

// Render entries
function renderEntries(filter = "") {
  const container = document.getElementById("entriesContainer");
  container.innerHTML = "";
  const filteredEntries = entries.filter(entry => 
    (entry.title || '').toLowerCase().includes(filter.toLowerCase()) ||
    entry.text.toLowerCase().includes(filter.toLowerCase())
  );
  
  filteredEntries.forEach((entry, filteredIndex) => {
    const originalIndex = entries.indexOf(entry);
    const entryCard = document.createElement("div");
    entryCard.className = "entry-card";

    const photoHtml = entry.photo ? `<img src="${entry.photo}" alt="Entry Photo" class="entry-photo">` : '';
    const timestamp = new Date(entry.date).toLocaleString();

    entryCard.innerHTML = `
      <span class="entry-mood">${entry.mood || ''}</span>
      <div class="entry-date">${timestamp}</div>
      <h3 class="entry-title">${entry.title || 'Untitled'}</h3>
      ${photoHtml}
      <p class="entry-text">${entry.text.substring(0, 150)}${entry.text.length > 150 ? '...' : ''}</p>
      <div class="entry-actions">
        <button onclick="openEditor(${originalIndex})" title="Edit">✏️</button>
        <button onclick="deleteEntry(${originalIndex})" title="Delete">🗑️</button>
        <button onclick="togglePin(${originalIndex})" title="Pin/Unpin">📌</button>
      </div>
    `;

    // Click to view full note
    entryCard.addEventListener("click", (e) => {
      if (!e.target.closest(".entry-actions")) {
        openFullNote(entry);
      }
    });

    container.appendChild(entryCard);
  });

  // Sort pinned notes on top
  entries.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  calculateStreak();
}

// Pin note
function togglePin(index) {
  entries[index].pinned = !entries[index].pinned;
  localStorage.setItem("entries", JSON.stringify(entries));
  renderEntries(document.getElementById("searchInput").value);
}

// Open full note
function openFullNote(entry) {
  document.getElementById("fullNoteOverlay").style.display = "flex";
  document.getElementById("fullNoteTitle").textContent = entry.title || "Untitled";
  document.getElementById("fullNoteText").textContent = entry.text;
  const photoEl = document.getElementById("fullNotePhoto");
  if(entry.photo) {
    photoEl.src = entry.photo;
    photoEl.style.display = "block";
  } else {
    photoEl.style.display = "none";
  }
  document.getElementById("fullNoteMood").textContent = entry.mood || "";
  document.getElementById("fullNoteDate").textContent = new Date(entry.date).toLocaleString();
}

function closeFullNote() {
  document.getElementById("fullNoteOverlay").style.display = "none";
}

// Open editor
function openEditor(index) {
  editingIndex = index;
  const titleInput = document.getElementById("entryTitle");
  const textInput = document.getElementById("entryText");
  const moodSelect = document.getElementById("moodSelect");
  const editorTitle = document.getElementById("editorTitle");
  const photoInput = document.getElementById("entryPhoto");

  if (index !== null && entries[index]) {
    const entry = entries[index];
    titleInput.value = entry.title || '';
    textInput.value = entry.text;
    moodSelect.value = entry.mood || '';
    photoInput.value = ''; // Reset file input
    editorTitle.textContent = 'Edit Entry';
    editingIndex = index;
  } else {
    titleInput.value = '';
    textInput.value = '';
    moodSelect.value = '';
    photoInput.value = '';
    editorTitle.textContent = 'New Entry';
    editingIndex = null;
  }
  document.getElementById("editorOverlay").style.display = "flex";
  titleInput.focus();
}

// Close editor
function closeEditor() {
  document.getElementById("editorOverlay").style.display = "none";
  editingIndex = null;
  document.querySelector(".editor-form").reset();
}

// Add sticker
function addSticker(sticker) {
  const textInput = document.getElementById("entryText");
  textInput.value += sticker + ' ';
  textInput.focus();
}

// Save entry
function saveEntry(event) {
  event.preventDefault();
  const title = document.getElementById("entryTitle").value.trim();
  const text = document.getElementById("entryText").value.trim();
  const mood = document.getElementById("moodSelect").value;
  const photoInput = document.getElementById("entryPhoto");

  function finalizeSave(photo) {
    if (!text) {
      alert("Please write something in your entry.");
      return;
    }

    if (editingIndex !== null) {
      const oldPhoto = entries[editingIndex].photo || null;
      entries[editingIndex] = {
        ...entries[editingIndex],
        title,
        text,
        mood,
        photo: photo || oldPhoto,
        date: Date.now()
      };
    } else {
      entries.push({ title, text, mood, photo, date: Date.now(), pinned: false });
    }

    localStorage.setItem("entries", JSON.stringify(entries));
    closeEditor();
    renderEntries(document.getElementById("searchInput").value);
  }

  if(photoInput.files[0]){
    const reader = new FileReader();
    reader.onload = function(e){
      finalizeSave(e.target.result);
    }
    reader.readAsDataURL(photoInput.files[0]);
  } else {
    finalizeSave(null);
  }
}

// Delete entry
function deleteEntry(index) {
  if (confirm("Are you sure you want to delete this entry? It will be gone forever.")) {
    entries.splice(index, 1);
    localStorage.setItem("entries", JSON.stringify(entries));
    renderEntries(document.getElementById("searchInput").value);
  }
}

// Set theme
function setTheme(theme) {
  document.body.className = theme;
  localStorage.setItem("theme", theme);
  document.getElementById("themeMenu").style.display = "none";
}

// Toggle theme menu
function toggleThemeMenu() {
  const menu = document.getElementById("themeMenu");
  menu.style.display = menu.style.display === "flex" ? "none" : "flex";
}

// Search
document.getElementById("searchInput").addEventListener("input", (e) => {
  renderEntries(e.target.value);
});

// Close menu on outside click
document.addEventListener("click", (e) => {
  const menu = document.getElementById("themeMenu");
  const toggle = document.querySelector(".theme-toggle");
  if (!toggle.contains(e.target) && !menu.contains(e.target)) {
    menu.style.display = "none";
  }
});

// Calculate streak
function calculateStreak() {
  if (entries.length === 0) {
    document.getElementById('streakCounter').textContent = 0;
    return;
  }
  const today = new Date().toDateString();
  const sorted = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));
  let streak = 0;
  let current = new Date();
  while (current.toDateString() === new Date(sorted[streak]?.date).toDateString() || streak === 0) {
    streak++;
    current.setDate(current.getDate() - 1);
  }
  document.getElementById('streakCounter').textContent = streak;
}

// Initialize
const savedTheme = localStorage.getItem("theme") || "professional";
setTheme(savedTheme);
renderEntries();
