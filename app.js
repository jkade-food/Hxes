const projects = [
  {
    id: "ashen-atlas",
    title: "The Ashen Atlas",
    posterTitle: "THE ASHEN\nATLAS",
    genre: "Fantasy",
    premise: "A young cartographer discovers a map that redraws itself around places the world has forgotten.",
    style: "Cinematic fantasy",
    palette: "cover-blue"
  },
  {
    id: "borrowed-crown",
    title: "The Borrowed Crown",
    posterTitle: "THE BORROWED\nCROWN",
    genre: "Adventure",
    premise: "A traveling mechanic takes a royal courier job and finds a kingdom with no one left to rule it.",
    style: "Bold cel animation",
    palette: "cover-red"
  },
  {
    id: "clockmakers-tide",
    title: "The Clockmaker's Tide",
    posterTitle: "THE CLOCKMAKER'S\nTIDE",
    genre: "Mystery",
    premise: "A clockmaker's apprentice finds a watch that counts down to events that have not happened yet.",
    style: "Dreamlike watercolor",
    palette: "cover-teal"
  },
  {
    id: "last-orchard",
    title: "The Last Orchard",
    posterTitle: "THE LAST\nORCHARD",
    genre: "Fantasy",
    premise: "On a floating island, a gardener protects the final seed of a tree said to hold the seasons.",
    style: "Soft pastel",
    palette: "cover-moss"
  },
  {
    id: "paper-comet",
    title: "Paper Comet",
    posterTitle: "PAPER\nCOMET",
    genre: "Science fiction",
    premise: "A radio host receives letters from a distant colony, each dated one day in the future.",
    style: "Cinematic fantasy",
    palette: "cover-violet"
  },
  {
    id: "quiet-signal",
    title: "A Quiet Signal",
    posterTitle: "A QUIET\nSIGNAL",
    genre: "Drama",
    premise: "Two former bandmates reconnect to restore a small community radio station.",
    style: "Soft pastel",
    palette: "cover-gold"
  }
];

const projectGrid = document.querySelector("#project-grid");
const projectFilter = document.querySelector("#project-filter");
const projectCount = document.querySelector("#project-count");
const emptyState = document.querySelector("#empty-state");
const status = document.querySelector("#status");
const searchButton = document.querySelector("#search-button");
const searchPanel = document.querySelector("#search-panel");
const searchInput = document.querySelector("#search-input");
const newProjectDialog = document.querySelector("#new-project-dialog");
const projectDialog = document.querySelector("#project-dialog");
const infoDialog = document.querySelector("#info-dialog");
const projectForm = document.querySelector("#new-project-form");

let selectedProject = null;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderProjects() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const filter = projectFilter.value;
  const visibleProjects = projects.filter((project) => {
    const matchesSearch = !query || `${project.title} ${project.genre} ${project.premise}`.toLocaleLowerCase().includes(query);
    const matchesFilter = filter === "all" || filter === "private" || project.isDraft === true;
    return matchesSearch && matchesFilter;
  });

  projectGrid.replaceChildren();
  for (const project of visibleProjects) {
    const card = createElement("article", "project-card");
    const cover = createElement("button", `project-cover ${project.palette}`, project.posterTitle ?? project.title.toUpperCase());
    cover.type = "button";
    cover.setAttribute("aria-label", `Open project ${project.title}`);
    const genre = createElement("span", "cover-tag", project.genre.toUpperCase());
    const title = createElement("span", "cover-title", project.posterTitle ?? project.title.toUpperCase());
    cover.replaceChildren(genre, title);
    cover.addEventListener("click", () => openProject(project));

    const meta = createElement("div", "project-meta");
    const visibility = createElement("span", "private-label");
    const lock = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    lock.setAttribute("viewBox", "0 0 24 24");
    lock.setAttribute("class", "lock-icon");
    lock.setAttribute("aria-hidden", "true");
    const lockPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    lockPath.setAttribute("d", "M6 10V7a6 6 0 0 1 12 0v3m-13 0h14v11H5z");
    lock.append(lockPath);
    visibility.append(lock, document.createTextNode(project.isDraft ? "Draft · Private" : "Private"));

    const more = createElement("button", "more-button", "···");
    more.type = "button";
    more.setAttribute("aria-label", `Project details for ${project.title}`);
    more.addEventListener("click", () => openProject(project));
    meta.append(visibility, more);

    const name = createElement("h2", "project-name", project.title);
    const detail = createElement("p", "project-detail", `${project.genre} · ${project.isDraft ? "Not generated" : "Story concept"}`);
    card.append(cover, meta, name, detail);
    projectGrid.append(card);
  }

  projectCount.textContent = `${visibleProjects.length} ${visibleProjects.length === 1 ? "project" : "projects"} · private to this browser demo`;
  emptyState.hidden = visibleProjects.length > 0;
}

function openProject(project) {
  selectedProject = project;
  document.querySelector("#project-dialog-title").textContent = project.title;
  document.querySelector("#project-dialog-meta").textContent = `${project.genre} · Private project draft`;
  document.querySelector("#project-dialog-premise").textContent = project.premise;
  document.querySelector("#project-dialog-style").textContent = project.style;
  document.querySelector("#generation-status").textContent = "AI generation is not connected; this is a project draft only.";
  projectDialog.showModal();
}

document.querySelector("#new-project-button").addEventListener("click", () => {
  projectForm.reset();
  newProjectDialog.showModal();
});

projectForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(projectForm);
  const title = String(formData.get("title")).trim();
  const premise = String(formData.get("premise")).trim();
  if (!title || !premise) return;

  const paletteOptions = ["cover-blue", "cover-red", "cover-teal", "cover-moss", "cover-violet", "cover-gold"];
  const project = {
    id: `draft-${Date.now()}`,
    title,
    genre: String(formData.get("genre")),
    premise,
    style: String(formData.get("style")),
    palette: paletteOptions[projects.length % paletteOptions.length],
    isDraft: true
  };
  projects.unshift(project);
  projectFilter.value = "all";
  searchInput.value = "";
  searchPanel.hidden = true;
  searchButton.setAttribute("aria-expanded", "false");
  newProjectDialog.close();
  renderProjects();
  status.textContent = `Created private draft "${title}". AI generation is not connected.`;
});

document.querySelector("#generate-button").addEventListener("click", () => {
  if (!selectedProject) return;
  document.querySelector("#generation-status").textContent = "Generation is unavailable: connect a licensed AI model and secure backend before generating episodes.";
});

for (const button of document.querySelectorAll("[data-close-dialog]")) {
  button.addEventListener("click", () => {
    document.querySelector(`#${button.dataset.closeDialog}`).close();
  });
}

searchButton.addEventListener("click", () => {
  const isOpening = searchPanel.hidden;
  searchPanel.hidden = !isOpening;
  searchButton.setAttribute("aria-expanded", String(isOpening));
  if (isOpening) searchInput.focus();
  else {
    searchInput.value = "";
    renderProjects();
  }
});

searchInput.addEventListener("input", renderProjects);
projectFilter.addEventListener("change", renderProjects);

document.querySelector("#menu-button").addEventListener("click", () => {
  document.querySelector("#projects-page").scrollIntoView({ behavior: "smooth", block: "start" });
});
document.querySelector("#help-button").addEventListener("click", () => infoDialog.showModal());
document.querySelector("#updates-button").addEventListener("click", () => infoDialog.showModal());

for (const button of document.querySelectorAll("[data-nav]")) {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-nav]").forEach((item) => item.removeAttribute("aria-current"));
    button.setAttribute("aria-current", "page");
    if (button.dataset.nav === "create") newProjectDialog.showModal();
    else if (button.dataset.nav === "watch") infoDialog.showModal();
    else if (button.dataset.nav === "profile") infoDialog.showModal();
    else document.querySelector("#projects-page").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

renderProjects();
