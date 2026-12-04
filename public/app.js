const ideaForm = document.getElementById("idea-form");
const titleInput = document.getElementById("title-input");
const descInput = document.getElementById("desc-input");
const categorySelect = document.getElementById("category-select");
const filterCategory = document.getElementById("filter-category");
const searchInput = document.getElementById("search-input");
const favFilterBtn = document.getElementById("fav-filter-btn");
const ideasGrid = document.getElementById("ideas-grid");

let categoriesLoaded = false;

// 1. Database එකෙන් Ideas සහ Categories ලබා ගැනීම
async function loadIdeas() {
  const search = searchInput.value.trim();
  const category = filterCategory.value;
  const favorites = favFilterBtn.dataset.active;

  // URL Parameters සකස් කිරීම
  const params = new URLSearchParams({ search, category, favorites });

  try {
    const res = await fetch(`/api/ideas?${params.toString()}`);
    const data = await res.json();

    if (data.error) throw new Error(data.error);

    // පළමු වතාවට පමණක් Categories dropdowns පිරවීම
    if (!categoriesLoaded && data.categories) {
      populateCategories(data.categories);
      categoriesLoaded = true;
    }

    renderIdeas(data.ideas);
  } catch (err) {
    ideasGrid.innerHTML = `<p class="loading">දෝෂයක් සිදු විය: ${err.message}</p>`;
  }
}

// Categories Dropdowns දෙකට data දැමීම
function populateCategories(categories) {
  categories.forEach((cat) => {
    const opt1 = new Option(cat.name, cat.id);
    const opt2 = new Option(cat.name, cat.id);
    categorySelect.add(opt1);
    filterCategory.add(opt2);
  });
}

// 2. ලැබුණු Ideas ටික HTML Cards විදිහට පෙන්වීම
function renderIdeas(ideas) {
  if (!ideas || ideas.length === 0) {
    ideasGrid.innerHTML = `<p class="loading">තවම Ideas කිසිවක් නැත. ඉහතින් අලුත් එකක් එකතු කරන්න!</p>`;
    return;
  }

  ideasGrid.innerHTML = ideas
    .map(
      (idea) => `
    <div class="idea-card">
      <div>
        <div class="card-top">
          <span class="category-badge">${idea.category_name || "General"}</span>
          <button class="fav-btn ${idea.is_favorite ? "active" : ""}" onclick="toggleFavorite(${idea.id}, ${idea.is_favorite})">
            ${idea.is_favorite ? "★" : "☆"}
          </button>
        </div>
        <h3>${escapeHTML(idea.title)}</h3>
        <p>${escapeHTML(idea.description || "විස්තරයක් ඇතුළත් කර නැත.")}</p>
      </div>
      
      <div class="card-footer">
        <select class="status-select" onchange="updateStatus(${idea.id}, this.value)">
          <option value="pending" ${idea.status === "pending" ? "selected" : ""}>⏳ Pending</option>
          <option value="in-progress" ${idea.status === "in-progress" ? "selected" : ""}>🎨 Designing</option>
          <option value="published" ${idea.status === "published" ? "selected" : ""}>✅ Published</option>
        </select>
        <button class="delete-btn" onclick="deleteIdea(${idea.id})">Delete</button>
      </div>
    </div>
  `
    )
    .join("");
}

// 3. අලුත් Idea එකක් Save කිරීම (POST)
ideaForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    title: titleInput.value.trim(),
    description: descInput.value.trim(),
    category_id: Number(categorySelect.value),
  };

  await fetch("/api/ideas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  titleInput.value = "";
  descInput.value = "";
  loadIdeas();
});

// 4. Favorite (තරු ලකුණ) Update කිරීම (PATCH)
async function toggleFavorite(id, currentStatus) {
  await fetch(`/api/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_favorite: !currentStatus }),
  });
  loadIdeas();
}

// 5. Status එක Update කිරීම (PATCH)
async function updateStatus(id, newStatus) {
  await fetch(`/api/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: newStatus }),
  });
}

// 6. Idea එකක් Delete කිරීම (DELETE)
async function deleteIdea(id) {
  if (!confirm("මෙම Idea එක මකා දැමීමට අවශ්‍යද?")) return;
  await fetch(`/api/${id}`, { method: "DELETE" });
  loadIdeas();
}

// Security: HTML injection වැළැක්වීමට
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, (tag) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  }[tag]));
}

// Event Listeners (Search & Filters)
searchInput.addEventListener("input", loadIdeas);
filterCategory.addEventListener("change", loadIdeas);
favFilterBtn.addEventListener("click", () => {
  const isActive = favFilterBtn.dataset.active === "true";
  favFilterBtn.dataset.active = String(!isActive);
  loadIdeas();
});

// App එක ආරම්භ වන විට දත්ත පූරණය කිරීම
loadIdeas();