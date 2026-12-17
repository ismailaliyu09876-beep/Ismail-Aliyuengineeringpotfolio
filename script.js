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
const shortlistForm = document.querySelector("#shortlistForm");
const shareShortlist = document.querySelector("#shareShortlist");
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#mainNav");
const chatLauncher = document.querySelector("#chatLauncher");
const siteChat = document.querySelector("#siteChat");
const chatMessages = document.querySelector("#chatMessages");
const chatHandoff = document.querySelector("#chatHandoff");
const chatHandoffForm = document.querySelector("#chatHandoffForm");
const chatTranscript = document.querySelector("#chatTranscript");
const chatThread = [];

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
  const pieceDetails = currentItems.map((piece) => {
    const image = document.querySelector(`.piece-card [data-id="${piece.id}"]`).closest(".piece-card").querySelector("img");
    const imageUrl = new URL(image.getAttribute("src"), window.location.href).href;
    return { ...piece, imageUrl };
  });
  shortlistCount.textContent = currentItems.length;
  panelCount.textContent = `(${currentItems.length})`;
  shareShortlist.disabled = currentItems.length === 0;
  document.querySelector("#shortlistPieceData").value = pieceDetails
    .map((piece) => `RLC / ${piece.id} — ${piece.name} (${piece.direction})`)
    .join("\n");
  document.querySelector("#shortlistPhotoLinks").value = pieceDetails
    .map((piece) => `RLC / ${piece.id} — ${piece.name}: ${piece.imageUrl}`)
    .join("\n");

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

async function submitForm(form, status, submitButton, successMessage, onSuccess) {
  if (!form.reportValidity()) return;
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
      throw new Error(details || result?.error || "The form service could not accept your message.");
    }

    status.textContent = successMessage;
    onSuccess();
  } catch (error) {
    status.textContent = error instanceof TypeError
      ? "Could not connect to the feedback service. Check your connection and try again."
      : error.message;
  } finally {
    submitButton.disabled = selectedPieces.size === 0 && form.id === "shortlistForm";
    submitButton.removeAttribute("aria-busy");
  }
}

document.querySelector("#feedbackForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.querySelector("#feedbackStatus");
  const submitButton = form.querySelector('button[type="submit"]');
  await submitForm(
    form,
    status,
    submitButton,
    "Thanks — your feedback has been sent. The owner can reply to the email you provided.",
    () => form.reset(),
  );
});

shortlistForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = document.querySelector("#shortlistStatus");
  await submitForm(
    shortlistForm,
    status,
    shareShortlist,
    "Enquiry sent with links to your selected pieces. The owner can reply to your email.",
    () => {
      shortlistForm.reset();
      selectedPieces.clear();
      document.querySelectorAll(".save-piece").forEach((button) => {
        button.setAttribute("aria-pressed", "false");
        const piece = pieces.find((item) => item.id === button.dataset.id);
        button.setAttribute("aria-label", `Add ${piece.name} to shortlist`);
      });
      updateShortlist();
    },
  );
});

document.querySelector("#feedbackPiece").addEventListener("change", (event) => {
  const match = event.target.value.match(/RLC \/ (\d{3})/);
  const piece = match && pieces.find((item) => item.id === match[1]);
  const image = piece && document.querySelector(`.piece-card [data-id="${piece.id}"]`).closest(".piece-card").querySelector("img");
  document.querySelector("#feedbackPhotoLink").value = image
    ? new URL(image.getAttribute("src"), window.location.href).href
    : "";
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

function addChatMessage(text, sender) {
  const message = { text, sender };
  chatThread.push(message);
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${sender === "visitor" ? "visitor-bubble" : "assistant-bubble"}`;
  bubble.textContent = text;
  chatMessages.append(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function assistantReply(message) {
  const normalized = message.toLowerCase();
  if (/\b(number|numbered|edition|rlc|001|002|003|004|005|006)\b/.test(normalized)) {
    return "Each sample has an RLC number to make it easy to refer to. Save pieces to your shortlist to email the owner their names and photo links. Numbers are sample identifiers, not confirmed stock.";
  }
  if (/\b(collection|browse|clothes|clothing|pieces|styles)\b/.test(normalized)) {
    return "We have six sample styles across four design directions. Tap “Explore the collection” to browse and filter them. The samples are for preview; ask the owner to confirm real designs and availability.";
  }
  if (/\b(price|cost|pay|payment|buy|order|available|availability|delivery|shipping|size)\b/.test(normalized)) {
    return "I can’t confirm prices, sizes, delivery, or stock automatically. Save the piece and send an enquiry, or choose “Talk to the owner” so they can reply by email.";
  }
  if (/\b(owner|human|agent|person|support|help|contact|email)\b/.test(normalized)) {
    chatHandoff.hidden = false;
    return "Of course. Leave your email below and I’ll pass this chat to the owner. They’ll follow up by email; there isn’t a live agent connected to this chat.";
  }
  return "Thanks for asking! I don’t have that detail to confirm. I can pass your question to the owner—choose “Talk to the owner” and leave your email for a reply.";
}

function openSiteChat() {
  siteChat.classList.add("is-open");
  siteChat.setAttribute("aria-hidden", "false");
  chatLauncher.setAttribute("aria-expanded", "true");
  document.querySelector("#chatMessage").focus();
}

function closeSiteChat() {
  siteChat.classList.remove("is-open");
  siteChat.setAttribute("aria-hidden", "true");
  chatLauncher.setAttribute("aria-expanded", "false");
  chatLauncher.focus();
}

chatLauncher.addEventListener("click", () => {
  if (siteChat.classList.contains("is-open")) closeSiteChat();
  else openSiteChat();
});
document.querySelector("#chatClose").addEventListener("click", closeSiteChat);

document.querySelectorAll("[data-chat-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.chatAction;
    if (action === "collection") {
      addChatMessage("Show me the collection", "visitor");
      addChatMessage("Of course! I’ll take you to the six sample pieces. Select a design direction or search by name to explore.", "assistant");
      document.querySelector("#collection").scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (action === "numbered") {
      addChatMessage(button.textContent, "visitor");
      addChatMessage(assistantReply("How do numbered pieces work?"), "assistant");
      return;
    }
    chatHandoff.hidden = false;
    addChatMessage(button.textContent, "visitor");
    addChatMessage("Absolutely. Leave your email below and I’ll pass this conversation to the owner for a follow-up by email.", "assistant");
    document.querySelector("#chatEmail").focus();
  });
});

document.querySelector("#chatComposer").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#chatMessage");
  const message = input.value.trim();
  if (!message) return;
  addChatMessage(message, "visitor");
  input.value = "";
  const reply = assistantReply(message);
  window.setTimeout(() => addChatMessage(reply, "assistant"), 250);
});

chatHandoffForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = document.querySelector("#chatHandoffStatus");
  const submitButton = chatHandoffForm.querySelector('button[type="submit"]');
  chatTranscript.value = chatThread
    .map(({ sender, text }) => `${sender === "visitor" ? "Visitor" : "Assistant"}: ${text}`)
    .join("\n");
  await submitForm(
    chatHandoffForm,
    status,
    submitButton,
    "Your conversation has been sent. The owner can reply to your email.",
    () => {
      chatHandoffForm.reset();
      chatThread.length = 0;
    },
  );
});

document.querySelector("#year").textContent = new Date().getFullYear();
filterPieces();
updateShortlist();
