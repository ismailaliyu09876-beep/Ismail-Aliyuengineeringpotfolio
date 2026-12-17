const pieces = [
  { id: "001", name: "Shoreline shirt", direction: "The Essentialist" },
  { id: "002", name: "Clean Cut overshirt", direction: "The Tailor" },
  { id: "003", name: "Earth Form tunic", direction: "The Artisan" },
  { id: "004", name: "After Hours set", direction: "The Statement" },
  { id: "005", name: "Still Form coat", direction: "The Essentialist" },
  { id: "006", name: "Open Horizon shirt", direction: "The Tailor" },
];

const cards = [...document.querySelectorAll(".piece-card")];
const filters = [...document.querySelectorAll(".direction-filter")];
const searchInput = document.querySelector("#collectionSearch");
const resultsLabel = document.querySelector("#resultsLabel");
const emptyResults = document.querySelector("#emptyResults");
const selectedPieces = new Set();
const shortlistCount = document.querySelector("#shortlistCount");
const panelCount = document.querySelector("#panelCount");
const shortlistItems = document.querySelector("#shortlistItems");
const shortlistPanel = document.querySelector("#shortlistPanel");
const scrim = document.querySelector("#scrim");
const shareShortlist = document.querySelector("#shareShortlist");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#mainNav");

let activeFilter = "all";

function filterPieces() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  cards.forEach((card) => {
    const matchesStyle = activeFilter === "all" || card.dataset.style === activeFilter;
    const matchesSearch = !query || card.dataset.search.includes(query);
    const visible = matchesStyle && matchesSearch;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  });

  resultsLabel.textContent = `Showing ${visibleCount} numbered ${visibleCount === 1 ? "piece" : "pieces"}`;
  emptyResults.hidden = visibleCount > 0;
}

filters.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filters.forEach((filter) => {
      const selected = filter === button;
      filter.classList.toggle("is-active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    filterPieces();
  });
});

searchInput.addEventListener("input", filterPieces);

function updateShortlist() {
  const currentItems = pieces.filter((piece) => selectedPieces.has(piece.id));
  shortlistCount.textContent = currentItems.length;
  panelCount.textContent = `(${currentItems.length})`;
  shareShortlist.disabled = currentItems.length === 0;

  if (currentItems.length === 0) {
    shortlistItems.innerHTML = '<p class="shortlist-empty">Save a piece to start your shortlist.</p>';
  } else {
    shortlistItems.innerHTML = currentItems.map((piece) => `
      <div class="shortlist-item">
        <div><strong>${piece.name}</strong><span>RLC / ${piece.id} · ${piece.direction}</span></div>
        <button class="remove-piece" type="button" data-remove="${piece.id}" aria-label="Remove ${piece.name} from shortlist">Remove</button>
      </div>
    `).join("");
  }
}

function openShortlist() {
  shortlistPanel.classList.add("is-open");
  scrim.classList.add("is-open");
  shortlistPanel.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  document.querySelector(".panel-close").focus();
}

function closeShortlist() {
  shortlistPanel.classList.remove("is-open");
  scrim.classList.remove("is-open");
  shortlistPanel.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  document.querySelector(".shortlist-trigger").focus();
}

document.querySelectorAll(".save-piece").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.id;
    if (selectedPieces.has(id)) {
      selectedPieces.delete(id);
      button.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-label", `Add ${pieces.find((piece) => piece.id === id).name} to shortlist`);
    } else {
      selectedPieces.add(id);
      button.setAttribute("aria-pressed", "true");
      button.setAttribute("aria-label", `Remove ${pieces.find((piece) => piece.id === id).name} from shortlist`);
    }
    updateShortlist();
  });
});

shortlistItems.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove]");
  if (!removeButton) return;
  selectedPieces.delete(removeButton.dataset.remove);
  const cardButton = document.querySelector(`.save-piece[data-id="${removeButton.dataset.remove}"]`);
  cardButton.setAttribute("aria-pressed", "false");
  cardButton.setAttribute("aria-label", `Add ${pieces.find((piece) => piece.id === removeButton.dataset.remove).name} to shortlist`);
  updateShortlist();
});

document.querySelector(".shortlist-trigger").addEventListener("click", openShortlist);
document.querySelector(".panel-close").addEventListener("click", closeShortlist);
scrim.addEventListener("click", closeShortlist);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && shortlistPanel.classList.contains("is-open")) closeShortlist();
});

document.querySelectorAll(".designer-choice").forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.pick;
    const selectedFilter = filters.find((filter) => filter.dataset.filter === activeFilter);
    filters.forEach((filter) => {
      const selected = filter === selectedFilter;
      filter.classList.toggle("is-active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    searchInput.value = "";
    filterPieces();
    document.querySelector("#collection").scrollIntoView({ behavior: "smooth" });
  });
});

shortlistItems.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && shortlistPanel.classList.contains("is-open")) closeShortlist();
});

shareShortlist.addEventListener("click", async () => {
  const currentItems = pieces.filter((piece) => selectedPieces.has(piece.id));
  if (currentItems.length === 0) return;
  const text = [
    "Hello Ranking Luxury Cloth,",
    "",
    "I would like to ask about these pieces:",
    ...currentItems.map((piece) => `• RLC / ${piece.id} — ${piece.name} (${piece.direction})`),
    "",
    "Please share current availability and pricing.",
  ].join("\n");

  await shareMessage({ title: "Enquiry — Ranking Luxury Cloth", text }, "#shortlistStatus");
});

async function shareMessage(message, statusSelector) {
  const status = document.querySelector(statusSelector);
  status.textContent = "";
  if (navigator.share) {
    try {
      await navigator.share(message);
      status.textContent = "Share sheet opened. Choose your messaging app to send this to the business.";
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(message.text);
    status.textContent = "Message copied. Paste it into your preferred messaging app to send it to the business.";
  } catch {
    status.textContent = "Sharing is unavailable in this browser. Please copy your message and send it manually.";
  }
}

document.querySelector("#feedbackForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const status = document.querySelector("#feedbackStatus");
  const submitButton = form.querySelector('button[type="submit"]');
  status.textContent = "";
  submitButton.disabled = true;
  submitButton.setAttribute("aria-busy", "true");

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    const result = await response.json().catch(() => null);

    if (!response.ok) {
      const details = result?.errors?.map((error) => error.message).filter(Boolean).join(" ");
      throw new Error(details || result?.error || "The form service could not accept your feedback.");
    }

    form.reset();
    status.textContent = "Thanks — your feedback has been sent to Ranking Luxury Cloth.";
  } catch (error) {
    status.textContent = error instanceof TypeError
      ? "Could not connect to the feedback service. Check your connection and try again."
      : error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.removeAttribute("aria-busy");
  }
});

menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
  mainNav.classList.toggle("is-open", !expanded);
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();
filterPieces();
updateShortlist();
