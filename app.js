const categoryButtons = [...document.querySelectorAll("#categories [data-category]")];
const storyCards = [...document.querySelectorAll(".show-card")];
const featured = document.querySelector("#featured");
const searchButton = document.querySelector("#search-button");
const searchPanel = document.querySelector("#search-panel");
const searchInput = document.querySelector("#search-input");
const catalogTitle = document.querySelector("#catalog-title");
const catalogCaption = document.querySelector("#catalog-caption");
const emptyState = document.querySelector("#empty-state");
const playerDialog = document.querySelector("#player-dialog");
const infoDialog = document.querySelector("#info-dialog");
const playerTitle = document.querySelector("#player-title");

let activeCategory = "all";
let showingSavedOnly = false;
const savedStories = new Set();

function renderCatalog() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  let visibleCount = 0;

  for (const card of storyCards) {
    const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
    const matchesQuery = !query || card.dataset.title.toLocaleLowerCase().includes(query);
    const matchesSaved = !showingSavedOnly || savedStories.has(card.dataset.id);
    card.hidden = !(matchesCategory && matchesQuery && matchesSaved);
    if (!card.hidden) visibleCount += 1;
  }

  const featuredMatchesCategory = activeCategory === "all" || featured.dataset.category === activeCategory;
  const featuredMatchesQuery = !query || "the last train to solaris fantasy adventure".includes(query);
  featured.hidden = showingSavedOnly
    ? !savedStories.has("solaris")
    : !featuredMatchesCategory || !featuredMatchesQuery;
  emptyState.hidden = visibleCount > 0 || !featured.hidden;
  catalogTitle.textContent = showingSavedOnly ? "My List" : query ? "Search results" : "Stories picked for you";
  catalogCaption.textContent = showingSavedOnly
    ? "Stories saved in this browser"
    : "Original fictional titles · browse by category";
}

for (const button of document.querySelectorAll("[data-watch]")) {
  button.addEventListener("click", () => {
    const id = button.dataset.watch;
    const isSaved = savedStories.has(id);
    if (isSaved) savedStories.delete(id);
    else savedStories.add(id);

    for (const matchingButton of document.querySelectorAll(`[data-watch="${id}"]`)) {
      matchingButton.setAttribute("aria-pressed", String(!isSaved));
      matchingButton.textContent = !isSaved ? "✓" : "＋";
    }

    if (showingSavedOnly) renderCatalog();
  });
}

for (const button of categoryButtons) {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    showingSavedOnly = false;
    for (const categoryButton of categoryButtons) {
      categoryButton.setAttribute("aria-pressed", String(categoryButton === button));
    }
    for (const navButton of document.querySelectorAll("[data-nav]")) {
      navButton.removeAttribute("aria-current");
    }
    document.querySelector('[data-nav="home"]').setAttribute("aria-current", "page");
    renderCatalog();
  });
}

document.querySelectorAll("[data-play]").forEach((button) => {
  button.addEventListener("click", () => {
    playerTitle.textContent = button.dataset.play;
    playerDialog.showModal();
  });
});

document.querySelector("#close-player").addEventListener("click", () => playerDialog.close());
document.querySelector("#close-info").addEventListener("click", () => infoDialog.close());

searchButton.addEventListener("click", () => {
  const isOpening = searchPanel.hidden;
  searchPanel.hidden = !isOpening;
  searchButton.setAttribute("aria-expanded", String(isOpening));
  if (isOpening) searchInput.focus();
  else {
    searchInput.value = "";
    renderCatalog();
  }
});

searchInput.addEventListener("input", () => {
  showingSavedOnly = false;
  renderCatalog();
});

document.querySelector("#menu-button").addEventListener("click", () => {
  document.querySelector("#categories").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#help-button").addEventListener("click", () => infoDialog.showModal());
document.querySelector("#updates-button").addEventListener("click", () => infoDialog.showModal());

document.querySelectorAll("[data-nav]").forEach((button) => {
  button.addEventListener("click", () => {
    for (const navButton of document.querySelectorAll("[data-nav]")) {
      navButton.removeAttribute("aria-current");
    }
    button.setAttribute("aria-current", "page");

    if (button.dataset.nav === "list") {
      showingSavedOnly = true;
      activeCategory = "all";
      for (const categoryButton of categoryButtons) {
        categoryButton.setAttribute("aria-pressed", String(categoryButton.dataset.category === "all"));
      }
      renderCatalog();
    } else if (button.dataset.nav === "home") {
      showingSavedOnly = false;
      activeCategory = "all";
      searchInput.value = "";
      for (const categoryButton of categoryButtons) {
        categoryButton.setAttribute("aria-pressed", String(categoryButton.dataset.category === "all"));
      }
      renderCatalog();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (button.dataset.nav === "browse") {
      document.querySelector("#categories").scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      infoDialog.showModal();
    }
  });
});

renderCatalog();
