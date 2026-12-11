const memberView = new URLSearchParams(window.location.search).get("view") === "member";
document.body.classList.toggle("member-view", memberView);
const videoLibrary = {
  "Wrist Curls": {
    "id": "LBp7ez0VzaI",
    "start": 2,
    "end": 7,
    "section": "Warm-up"
  },
  "Shoulder Rotation": {
    "id": "LBp7ez0VzaI",
    "start": 10,
    "end": 16,
    "section": "Warm-up"
  },
  "Hand Rotation": {
    "id": "LBp7ez0VzaI",
    "start": 21,
    "end": 34,
    "section": "Warm-up"
  },
  "Body Twist": {
    "id": "LBp7ez0VzaI",
    "start": 39,
    "end": 46,
    "section": "Warm-up"
  },
  "Hip Rotation": {
    "id": "LBp7ez0VzaI",
    "start": 51,
    "end": 74,
    "section": "Warm-up"
  },
  "Toe Touch (Warm-up)": {
    "id": "LBp7ez0VzaI",
    "start": 85,
    "end": 90,
    "section": "Warm-up"
  },
  "Shoulder Tap": {
    "id": "LBp7ez0VzaI",
    "start": 94,
    "end": 100,
    "section": "Functional Training"
  },
  "Push-up Jack": {
    "id": "LBp7ez0VzaI",
    "start": 102,
    "end": 108,
    "section": "Functional Training"
  },
  "Push-up Toe Touch": {
    "id": "LBp7ez0VzaI",
    "start": 115,
    "end": 126,
    "section": "Functional Training"
  },
  "Shoulder Tap Jack": {
    "id": "LBp7ez0VzaI",
    "start": 130,
    "end": 136,
    "section": "Functional Training"
  },
  "Squat and Press": {
    "id": "LBp7ez0VzaI",
    "start": 138,
    "end": 150,
    "section": "Functional Training"
  },
  "Squat and Side Knee Tuck": {
    "id": "LBp7ez0VzaI",
    "start": 156,
    "end": 165,
    "section": "Functional Training"
  },
  "Diamond Push-up": {
    "id": "LBp7ez0VzaI",
    "start": 175,
    "end": 184,
    "section": "Functional Training"
  },
  "Jack and Press": {
    "id": "LBp7ez0VzaI",
    "start": 189,
    "end": 194,
    "section": "Functional Training"
  },
  "Side Knee Tuck": {
    "id": "LBp7ez0VzaI",
    "start": 197,
    "end": 207,
    "section": "Functional Training"
  },
  "Mountain Climbers": {
    "id": "LBp7ez0VzaI",
    "start": 214,
    "end": 223,
    "section": "Functional Training"
  },
  "Plank with Side Leg Raises": {
    "id": "LBp7ez0VzaI",
    "start": 228,
    "end": 236,
    "section": "Functional Training"
  },
  "Dumbbell Military Jog": {
    "id": "LBp7ez0VzaI",
    "start": 239,
    "end": 248,
    "section": "Functional Training"
  },
  "Squat Jump": {
    "id": "LBp7ez0VzaI",
    "start": 254,
    "end": 262,
    "section": "Functional Training"
  },
  "Burpees": {
    "id": "LBp7ez0VzaI",
    "start": 270,
    "end": 279,
    "section": "Functional Training"
  },
  "Wall Sit": {
    "id": "LBp7ez0VzaI",
    "start": 291,
    "end": 300,
    "section": "Functional Training"
  },
  "Half Crunches": {
    "id": "LBp7ez0VzaI",
    "start": 306,
    "end": 314,
    "section": "Core & Abs Training"
  },
  "Toe Touch": {
    "id": "LBp7ez0VzaI",
    "start": 318,
    "end": 327,
    "section": "Core & Abs Training"
  },
  "Heel Touch": {
    "id": "LBp7ez0VzaI",
    "start": 333,
    "end": 339,
    "section": "Core & Abs Training"
  },
  "Russian Twist": {
    "id": "LBp7ez0VzaI",
    "start": 345,
    "end": 354,
    "section": "Core & Abs Training"
  },
  "Kick Out": {
    "id": "LBp7ez0VzaI",
    "start": 362,
    "end": 370,
    "section": "Core & Abs Training"
  },
  "V-Up Hold": {
    "id": "LBp7ez0VzaI",
    "start": 377,
    "end": 382,
    "section": "Core & Abs Training"
  },
  "Leg Raises": {
    "id": "LBp7ez0VzaI",
    "start": 387,
    "end": 393,
    "section": "Core & Abs Training"
  },
  "Flutter Kicks": {
    "id": "LBp7ez0VzaI",
    "start": 401,
    "end": 408,
    "section": "Core & Abs Training"
  },
  "Scissors": {
    "id": "LBp7ez0VzaI",
    "start": 416,
    "end": 423,
    "section": "Core & Abs Training"
  },
  "Plank Hold": {
    "id": "LBp7ez0VzaI",
    "start": 426,
    "end": 432,
    "section": "Core & Abs Training"
  },
  "Side Plank": {
    "id": "LBp7ez0VzaI",
    "start": 437,
    "end": 444,
    "section": "Core & Abs Training"
  }
};
const builtinVariations = structuredClone(videoLibrary);
const variationAliases = {"Push-Up Position Jack":"Push-up Jack","Push-Up Position Toe Touch":"Push-up Toe Touch","Diamond Push-Up":"Diamond Push-up","Mountain Climber":"Mountain Climbers","DB Military Jog":"Dumbbell Military Jog"};
const CUSTOM_VARIATIONS_STORAGE_KEY = "functionalBatchCustomVariations";
const LOCAL_BATCHES_STORAGE_KEY = "functionalBatchLocalBatches";

const LOCAL_API_BASE_URL = "http://127.0.0.1:5000";
const isLocalFrontend =
  window.location.protocol === "file:" ||
  ["localhost", "127.0.0.1", ""].includes(window.location.hostname);
const usesBrowserStorage =
  window.location.protocol === "file:" ||
  window.location.hostname.endsWith("github.io");

const API_BASE_URL = window.location.protocol === "file:" ? LOCAL_API_BASE_URL : "";

function apiUrl(path) {
  return `${API_BASE_URL}${path}`;
}

function parseYouTubeVideoId(url) {
  const raw = String(url || "").trim();
  if (!raw) return "";

  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] || "";
    }

    if (host === "youtube.com" || host.endsWith(".youtube.com")) {
      if (parsed.searchParams.get("v")) {
        return parsed.searchParams.get("v");
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      const videoPathKeys = new Set(["embed", "shorts", "live"]);
      if (videoPathKeys.has(parts[0]) && parts[1]) {
        return parts[1];
      }
    }
  } catch (_error) {
    return raw.length === 11 ? raw : "";
  }

  return "";
}

function readCustomVariations() {
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOM_VARIATIONS_STORAGE_KEY) || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch (_error) {
    return {};
  }
}

function parseTimeInput(value) {
  const raw = String(value || "").trim();
  if (!raw) return NaN;

  if (raw.includes(":")) {
    const parts = raw.split(":").map(part => part.trim());
    if (parts.length !== 2) return NaN;

    const minutes = Number(parts[0]);
    const seconds = Number(parts[1]);
    if (!Number.isFinite(minutes) || !Number.isFinite(seconds) || seconds < 0 || seconds >= 60) return NaN;
    return minutes * 60 + seconds;
  }

  const dotMinutesMatch = raw.match(/^(\d+)\.(\d{2})$/);
  if (dotMinutesMatch) {
    const minutes = Number(dotMinutesMatch[1]);
    const seconds = Number(dotMinutesMatch[2]);
    if (seconds >= 60) return NaN;
    return minutes * 60 + seconds;
  }

  return Number(raw);
}

function loadCustomVariations() {
  try {
    const saved = readCustomVariations();
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return;

    Object.entries(saved).forEach(([name, videoData]) => {
      if (!name || !videoData || typeof videoData !== "object") return;
      if (!/^[A-Za-z0-9_-]{11}$/.test(videoData.id) || !Number.isFinite(videoData.start) || !Number.isFinite(videoData.end) || videoData.start < 0 || videoData.end <= videoData.start || videoData.end > 86400) return;
      videoLibrary[name] = {
        id: videoData.id,
        start: videoData.start,
        end: videoData.end,
        section: builtinVariations[name]?.section || "My Variations",
      };
    });
  } catch (error) {
    console.warn("Could not load custom variations:", error);
  }
}

function persistCustomVariation(name, videoData) {
  const saved = readCustomVariations();
  saved[name] = videoData;
  localStorage.setItem(CUSTOM_VARIATIONS_STORAGE_KEY, JSON.stringify(saved));
}

function removePersistedCustomVariation(name) {
  const saved = readCustomVariations();
  delete saved[name];
  localStorage.setItem(CUSTOM_VARIATIONS_STORAGE_KEY, JSON.stringify(saved));
}

function readLocalBatches() {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_BATCHES_STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (_error) {
    return [];
  }
}

function writeLocalBatches(batches) {
  localStorage.setItem(LOCAL_BATCHES_STORAGE_KEY, JSON.stringify(batches));
}

function createLocalId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function cloneBatchExercises(exercises) {
  return (Array.isArray(exercises) ? exercises : []).map(ex => ({ ...ex }));
}

function createLocalBatch({ name, musicKey, exercises }) {
  const now = new Date().toISOString();
  const batch = {
    _id: createLocalId(),
    name,
    musicKey: musicKey || "energetic",
    exercises: cloneBatchExercises(exercises),
    createdAt: now,
    updatedAt: now
  };
  const batches = [batch, ...readLocalBatches()];
  writeLocalBatches(batches);
  return batch;
}

function updateLocalBatch(id, { name, musicKey, exercises }) {
  const batches = readLocalBatches();
  const index = batches.findIndex(batch => batch._id === id);
  if (index === -1) {
    throw new Error("Batch not found");
  }

  batches[index] = {
    ...batches[index],
    name,
    musicKey: musicKey || "energetic",
    exercises: cloneBatchExercises(exercises),
    updatedAt: new Date().toISOString()
  };
  writeLocalBatches(batches);
  return batches[index];
}

function deleteLocalBatch(id) {
  const batches = readLocalBatches();
  const nextBatches = batches.filter(batch => batch._id !== id);
  if (nextBatches.length === batches.length) {
    throw new Error("Batch not found");
  }

  writeLocalBatches(nextBatches);
}

async function loadSeedBatches() {
  try {
    const response = await fetch("seed-batches.json", { cache: "no-store" });
    if (!response.ok) return [];

    const batches = await response.json();
    return Array.isArray(batches) ? batches : [];
  } catch (_error) {
    return [];
  }
}

async function readErrorMessage(response, fallbackMessage) {
  const text = await response.text();

  if (!text) {
    return `${fallbackMessage} (${response.status})`;
  }

  try {
    const data = JSON.parse(text);
    return data.message || `${fallbackMessage} (${response.status})`;
  } catch (_error) {
    return `${fallbackMessage} (${response.status})`;
  }
}

let currentBatch = [];
let savedBatches = [];
let editingIndex = null;

const backgroundMusicOptions = [
  { key: "energetic", label: "Energetic", src: "assets/gym-beat.mp3" },
  { key: "peaceful", label: "Peaceful", src: "assets/peaceful.mp3" },
  { key: "meditation", label: "Meditation", src: "assets/meditation.mp3" },
  { key: "yoga", label: "Yoga", src: "assets/yoga.mp3" },
  { key: "nature", label: "Nature / Ambient", src: "assets/nature.mp3" }
];

let currentBatchMusicKey = "energetic";

let player;
let loopInterval;

let restSeconds = 10; // default rest time (can customize later)
let restInterval = null;
  document.querySelector(".bottom-nav").classList.remove("hidden");

let repInterval = null;
let workoutActive = false;
let isPaused = false;

let activeBatch = null;
let activeBatchIndex = null;

let batchMode = "create"; // "create" | "edit"
let editingBatchId = null;
let editingBatchName = "";
let libraryReturnScreen = "homeScreen";

let currentExerciseIndex = 0;
let currentRep = 0;
let currentExercise = null;
let exerciseElapsedMs = 0;
let exerciseLastTickMs = null;
let exerciseCompleted = false;
let nextExerciseFlashShown = false;
let playerReady = false;
let loadedVideoId = null;
let popupVideoData = null;
let previewPlayer = null;
let playbackGeneration = 0;
let workoutPhase = "idle";
let introTimeout = null;
let transitionTimeout = null;

function hideNextExerciseFlash() {
  const el = document.getElementById("nextExerciseFlash");
  if (!el) return;
  el.style.display = "none";
  el.classList.remove("flash");
  el.textContent = "";
}

function showNextExerciseFlash(text) {
  const el = document.getElementById("nextExerciseFlash");
  if (!el) return;
  el.textContent = text;
  el.style.display = "block";
  el.classList.remove("flash");
  void el.offsetWidth; // restart animation
  el.classList.add("flash");
}

let bgMusic = document.getElementById("bgMusic");
let beatInterval = null;
let bgMusicLoadErrorShown = false;



function onYouTubeIframeAPIReady() {
  player = new YT.Player("youtubePlayer", {
    playerVars: {
      autoplay: 0,
      controls: 0,
      modestbranding: 1,
      rel: 0,
      cc_load_policy: 0,
      iv_load_policy: 3,
      playsinline: 1,
      mute: 1
    },

    events: {
      onReady: function (event) {
        playerReady = true;
        event.target.mute();
        disableCaptions(event.target);
        if (workoutActive) loadCurrentVideo();
      },
      onApiChange: event => disableCaptions(event.target),
      onStateChange: event => disableCaptions(event.target),
      onError: () => {
        document.getElementById("playerVideoStatus").textContent = "Video unavailable. Counting continues; you can pause or skip.";
      },
      onAutoplayBlocked: () => {
        if (workoutActive && !isPaused) togglePause();
        document.getElementById("playerVideoStatus").textContent = "Playback was blocked. Tap Play to continue.";
      },
    }

  });
}

function disableCaptions(target) {
  try {
    const modules = target.getOptions?.();
    if (Array.isArray(modules) && !modules.includes("captions")) return;
    target.setOption?.("captions", "track", {});
    target.unloadModule?.("captions");
  } catch (_) { /* Caption modules may not be ready until onApiChange. */ }
}


// -------- SCREEN SWITCH --------

function switchScreen(id) {
  if (id !== "playerScreen" && workoutActive) stopWorkoutPlayback();
  if (id !== "libraryScreen") closePopup();
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  document.body.classList.toggle("workout-mode", id === "playerScreen");
  if (memberView && window.parent !== window) {
    window.parent.postMessage({ type: "zenith-functional-playback", playing: id === "playerScreen" }, "*");
  }
}

// -------- HOME --------

function goHome() {
  batchMode = "create";
  editingBatchId = null;
  editingBatchName = "";
  libraryReturnScreen = "homeScreen";
  switchScreen("homeScreen");
  document.querySelector(".bottom-nav").classList.remove("hidden");

  renderSavedBatches();
}

function startCreateBatch() {
  if (memberView) return;
  batchMode = "create";
  editingBatchId = null;
  editingBatchName = "";
  libraryReturnScreen = "homeScreen";
  activeBatch = null;
  activeBatchIndex = null;
  currentBatch = [];
  currentBatchMusicKey = "energetic";
  updateSelectedCount();
  openVideoLibrary();
}

function openAddVariationScreen() {
  if (memberView) return;
  renderDeleteVariationOptions();
  switchScreen("addVariationScreen");
  document.querySelector(".bottom-nav").classList.remove("hidden");
}

function clearAddVariationForm() {
  const fields = [
    "variationNameInput",
    "variationYoutubeInput",
    "variationStartInput",
    "variationDurationInput"
  ];

  fields.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = id === "variationStartInput" ? "0" : "";
  });
}

function saveCustomVariation() {
  if (memberView) return;
  const name = document.getElementById("variationNameInput").value.trim();
  const youtubeUrl = document.getElementById("variationYoutubeInput").value.trim();
  const start = parseTimeInput(document.getElementById("variationStartInput").value || "0");
  const duration = parseTimeInput(document.getElementById("variationDurationInput").value);
  const videoId = parseYouTubeVideoId(youtubeUrl);

  if (!name || name.length > 100) {
    alert("Enter a variation name.");
    return;
  }

  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    alert("Enter a valid YouTube URL.");
    return;
  }

  if (!Number.isFinite(start) || start < 0) {
    alert("Start time must be 0 or more.");
    return;
  }

  if (!Number.isFinite(duration) || duration <= 0 || start + duration > 86400) {
    alert("Loop duration must be more than 0 seconds.");
    return;
  }

  if (videoLibrary[name] && !confirm(`Replace existing variation "${name}"?`)) {
    return;
  }

  const videoData = {
    id: videoId,
    start,
    end: start + duration,
    section: builtinVariations[name]?.section || "My Variations",
  };

  videoLibrary[name] = videoData;
  persistCustomVariation(name, videoData);
  renderDeleteVariationOptions();
  clearAddVariationForm();
  alert(`"${name}" added to Video Library.`);
  openVideoLibrary();
}

function renderDeleteVariationOptions() {
  const select = document.getElementById("deleteVariationSelect");
  if (!select) return;

  const saved = readCustomVariations();
  const names = Object.keys(saved).sort();
  select.innerHTML = "";

  if (names.length === 0) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No saved variations";
    select.appendChild(option);
    select.disabled = true;
    return;
  }

  select.disabled = false;
  names.forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  });
}

function deleteCustomVariation() {
  if (memberView) return;
  const select = document.getElementById("deleteVariationSelect");
  if (!select || !select.value) {
    alert("No saved variation selected.");
    return;
  }

  const name = select.value;
  if (!confirm(`Delete saved variation "${name}"?`)) {
    return;
  }

  removePersistedCustomVariation(name);
  if (builtinVariations[name]) videoLibrary[name] = { ...builtinVariations[name] };
  else delete videoLibrary[name];
  renderDeleteVariationOptions();
  alert(`"${name}" deleted from Video Library.`);
}

function renderSavedBatches() {
  const list = document.getElementById("batchList");
  list.innerHTML = "";

  if (savedBatches.length === 0) {
    list.innerHTML = `<p class="muted">No batches created yet</p>`;
    return;
  }

  savedBatches.forEach((batch, index) => {
    const div = document.createElement("div");
    div.className = "card";
    div.innerText = batch.name;
    div.tabIndex = 0;
    div.setAttribute("role", "button");
    div.onkeydown = event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openExistingBatch(index); } };
    div.onclick = () => openExistingBatch(index);
    list.appendChild(div);
  });
}

// -------- VIDEO LIBRARY --------

function openVideoLibrary() {
  if (memberView) return;
  configureLibraryButtons();
  updateSelectedCount();
  switchScreen("libraryScreen");
  renderExercises();
}

function configureLibraryButtons() {
  const backBtn = document.getElementById("libraryBackBtn");
  const continueBtn = document.getElementById("libraryContinueBtn");
  if (!backBtn || !continueBtn) return;

  if (batchMode === "edit") {
    backBtn.textContent = "Back to Batch";
    continueBtn.textContent = "Done";
  } else {
    backBtn.textContent = "Cancel / Back";
    continueBtn.textContent = "View Batch / Continue";
  }
}

function cancelLibrary() {
  if (batchMode === "edit") {
    renderExistingBatch();
    switchScreen("existingBatchScreen");
    return;
  }
  currentBatch = [];
  updateSelectedCount();
  goHome();
}

function continueFromLibrary() {
  if (batchMode === "edit") {
    renderExistingBatch();
    switchScreen("existingBatchScreen");
    return;
  }
  viewBatch();
}

function openVideoLibraryFromExisting() {
  if (!editingBatchId) {
    alert("Open a batch first.");
    return;
  }
  libraryReturnScreen = "existingBatchScreen";
  openVideoLibrary();
}

function renderExercises() {
  const list = document.getElementById("exerciseList");
  list.innerHTML = "";

  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const sections = ["Warm-up", "Functional Training", "Core & Abs Training", "My Variations"];
  let matches = 0;
  sections.forEach(section => {
    const names = Object.keys(videoLibrary).filter(name =>
      (videoLibrary[name].section || "My Variations") === section &&
      `${name} ${section}`.toLowerCase().includes(query));
    if (!names.length) return;
    matches += names.length;
    const group = document.createElement("section");
    group.className = "exercise-section";
    const heading = document.createElement("h2");
    heading.textContent = `${section} (${names.length})`;
    group.appendChild(heading);
    names.forEach(name => {
    const div = document.createElement("div");
    div.className = "exercise-item";
    div.dataset.exercise = name;

    const label = document.createElement("span");
    label.textContent = name;
    const timeline = document.createElement("small");
    const data = videoLibrary[name];
    timeline.textContent = `${formatClipTime(data.start)} – ${formatClipTime(data.end)}`;
    label.appendChild(timeline);

    const button = document.createElement("button");
    button.type = "button";
    const count = currentBatch.filter(ex => (variationAliases[ex.name] || ex.name) === name).length;
    button.textContent = count ? `+ Add (${count} added)` : "+ Add";
    button.onclick = () => openPopup(name);

    div.appendChild(label);
    div.appendChild(button);
    group.appendChild(div);
    });
    list.appendChild(group);
  });
  if (!matches) list.textContent = "No exercises match your search.";
}

function formatClipTime(seconds) {
  return `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;
}

function renderSelectedExercises() {
  const list = document.getElementById("selectedExercises");
  list.replaceChildren();
  document.getElementById("selectionTotal").textContent = currentBatch.length;
  if (!currentBatch.length) {
    const empty = document.createElement("li");
    empty.className = "selection-empty";
    empty.textContent = "Add exercises to build your batch. They will appear here in order.";
    list.appendChild(empty);
  }
  currentBatch.forEach((ex, index) => {
    const row = document.createElement("li");
    const title = document.createElement("span");
    title.textContent = `${index + 1}. ${ex.name}`;
    const info = document.createElement("small");
    info.textContent = `${ex.reps} reps · ${ex.repTime}s per rep`;
    title.appendChild(info);
    const actions = document.createElement("div");
    for (const [label, action] of [["Edit", () => openPopup(ex.name, index)], ["Remove", () => removeVariation(index)]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.setAttribute("aria-label", `${label} ${ex.name} at position ${index + 1}`);
      button.onclick = action;
      actions.appendChild(button);
    }
    row.append(title, actions);
    list.appendChild(row);
  });
}

// -------- POPUP --------

function openPopup(name, index = null) {
  if (memberView) return;
  editingIndex = index;
  const existing = index !== null ? currentBatch[index] : null;
  popupVideoData = existing
    ? { id: existing.videoId, start: existing.start, end: existing.end }
    : videoLibrary[name] || videoLibrary[variationAliases[name]];
  document.getElementById("popupName").value = name;
  clearPopupPreview();

  if (index !== null) {
    document.getElementById("popupReps").value = currentBatch[index].reps;
    document.getElementById("popupRepTime").value = currentBatch[index].repTime;
  } else {
    document.getElementById("popupReps").value = 10;
    document.getElementById("popupRepTime").value = 2;
  }

  document.getElementById("popup").classList.remove("hidden");
}

function closePopup() {
  clearPopupPreview();
  document.getElementById("popup").classList.add("hidden");
}

function clearPopupPreview() {
  previewPlayer?.destroy?.();
  previewPlayer = null;
  const preview = document.getElementById("popupPreview");
  const frame = document.getElementById("popupPreviewFrame");
  if (frame) frame.src = "";
  if (preview && !document.getElementById("popupPreviewFrame")) {
    const frame = document.createElement("iframe");
    frame.id = "popupPreviewFrame";
    frame.title = "Variation preview";
    frame.allow = "autoplay; encrypted-media; picture-in-picture";
    preview.appendChild(frame);
  }
  if (preview) preview.classList.add("hidden");
}

function previewPopupVariation() {
  const exerciseName = document.getElementById("popupName").value;
  const videoData = popupVideoData;
  if (!videoData) {
    alert(`No video configured for "${exerciseName}".`);
    return;
  }

  clearPopupPreview();
  const preview = document.getElementById("popupPreview");
  const frame = document.getElementById("popupPreviewFrame");
  if (!preview || !frame) return;

  const params = new URLSearchParams({
    autoplay: "1",
    controls: "1",
    modestbranding: "1",
    rel: "0",
    cc_load_policy: "0",
    enablejsapi: "1",
    origin: window.location.origin,
    start: Math.floor(videoData.start).toString(),
    end: Math.ceil(videoData.end).toString()
  });

  frame.src = `https://www.youtube.com/embed/${videoData.id}?${params.toString()}`;
  preview.classList.remove("hidden");
  if (window.YT?.Player) {
    previewPlayer = new YT.Player(frame, {
      events: {
        onReady: event => disableCaptions(event.target),
        onApiChange: event => disableCaptions(event.target),
        onStateChange: event => disableCaptions(event.target),
      },
    });
  }
}

function addToBatch() {
  if (memberView) return;
  const exerciseName = document.getElementById("popupName").value;
const videoData = popupVideoData;
  if (!videoData) {
    alert(`No video configured for "${exerciseName}".`);
    return;
  }

const item = {
  name: exerciseName,
  videoId: videoData.id,
  start: videoData.start,
  end: videoData.end,
  reps: Number(document.getElementById("popupReps").value),
  repTime: Number(document.getElementById("popupRepTime").value)
};
  if (!item.name.trim() || item.name.length > 100 || !Number.isInteger(item.reps) || item.reps < 1 || item.reps > 1000 || !Number.isFinite(item.repTime) || item.repTime < .5 || item.repTime > 60) {
    alert("Enter a name, 1–1000 whole reps, and 0.5–60 seconds per rep.");
    return;
  }
  if (editingIndex !== null) {
    currentBatch[editingIndex] = item;
  } else {
    currentBatch.push(item);
  }

  updateSelectedCount();

  if (batchMode === "edit") {
    const existingScreen = document.getElementById("existingBatchScreen");
    if (existingScreen && existingScreen.classList.contains("active")) {
      renderExistingBatch();
    }
  }

  const reviewScreen = document.getElementById("reviewScreen");
  if (reviewScreen && reviewScreen.classList.contains("active")) {
    renderReview();
  }

  closePopup();
  editingIndex = null;
}

function updateSelectedCount() {
  document.getElementById("selectedCount").innerText = currentBatch.length;
  renderSelectedExercises();
  if (document.getElementById("libraryScreen").classList.contains("active")) renderExercises();
}

// -------- REVIEW SCREEN --------

function viewBatch() {
  renderReview();
  switchScreen("reviewScreen");
}

function renderReview() {
  syncBatchMusicUI();
  renderBatchRows("reviewList");
}

function renderBatchRows(id) {
  const list = document.getElementById(id);
  list.replaceChildren();
  if (!currentBatch.length) { list.textContent = "No variations in this batch"; return; }
  currentBatch.forEach((ex, index) => {
    const row = document.createElement("div"); row.className = "exercise-item";
    const title = document.createElement("span");
    title.textContent = ex.name + " | Reps: " + ex.reps + " | Sec/Rep: " + ex.repTime;
    if (memberView) {
      const play = document.createElement("button");
      play.type = "button";
      play.textContent = "Play variation";
      play.setAttribute("aria-label", `Play ${ex.name} at position ${index + 1}`);
      play.onclick = () => startWorkout(index);
      row.append(title, play); list.appendChild(row); return;
    }
    const actions = document.createElement("div"); actions.className = "row-actions";
    for (const [label, action, disabled] of [
      ["Up", () => moveVariation(index, -1), index === 0],
      ["Down", () => moveVariation(index, 1), index === currentBatch.length - 1],
      ["Edit", () => openPopup(ex.name, index), false],
      ["Remove", () => removeVariation(index), false],
    ]) {
      const button = document.createElement("button"); button.type = "button";
      button.textContent = label; button.disabled = disabled; button.onclick = action;
      actions.appendChild(button);
    }
    row.append(title, actions); list.appendChild(row);
  });
}

// -------- SAVE BATCH --------

async function saveBatch() {
  if (memberView) return;
  if (currentBatch.length === 0) {
    alert("Add at least one exercise before saving.");
    return;
  }

  const batchName = prompt("Enter Batch Name:");
  if (!batchName || !batchName.trim()) {
    return;
  }

  if (usesBrowserStorage) {
    createLocalBatch({
      name: batchName.trim(),
      musicKey: currentBatchMusicKey,
      exercises: currentBatch
    });

    currentBatch = [];
    updateSelectedCount();
    await loadSavedBatches();
    goHome();
    return;
  }

  try {
    const response = await fetch(apiUrl("/api/batches"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: batchName.trim(),
        musicKey: currentBatchMusicKey,
        exercises: currentBatch
      })
    });

    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Failed to save batch"));
    }

    await response.json();

    currentBatch = [];
    updateSelectedCount();
    await loadSavedBatches();
    goHome();
  } catch (error) {
    console.error("Fetch error:", error);
    alert(`Could not save batch. ${error.message}`);
  }
}

async function loadSavedBatches() {
  if (usesBrowserStorage) {
    savedBatches = readLocalBatches();
    if (savedBatches.length === 0) {
      const seedBatches = await loadSeedBatches();
      if (seedBatches.length > 0) {
        writeLocalBatches(seedBatches);
        savedBatches = seedBatches;
      }
    }

    renderSavedBatches();
    return;
  }

  try {
    const res = await fetch(apiUrl("/api/batches"), { cache: "no-store" });
    if (!res.ok) {
      throw new Error("Failed to fetch batches");
    }

    const data = await res.json();
    savedBatches = data;
    renderSavedBatches();
  } catch (err) {
    console.error("Error loading batches:", err);
    const list = document.getElementById("batchList");
    list.textContent = "Batches could not load. Please try again.";
    const retry = document.createElement("button");
    retry.textContent = "Retry loading batches";
    retry.onclick = loadSavedBatches;
    list.appendChild(retry);
  }
}

// -------- EXISTING BATCH SCREEN --------

function openExistingBatch(index) {
  const selected = savedBatches[index];
  if (!selected) return;

  batchMode = "edit";
  activeBatchIndex = index;
  editingBatchId = selected._id || null;
  editingBatchName = selected.name || "";
  currentBatchMusicKey = selected.musicKey || "energetic";

  currentBatch = (selected.exercises || []).map(ex => ({ ...ex }));
  updateSelectedCount();

  activeBatch = {
    ...selected,
    name: editingBatchName,
    musicKey: currentBatchMusicKey,
    exercises: currentBatch
  };

  renderExistingBatch();
  switchScreen("existingBatchScreen");
}

function renderExistingBatch() {
  document.getElementById("existingBatchTitle").textContent = editingBatchName || activeBatch?.name || "";
  syncBatchMusicUI();
  renderBatchRows("existingBatchList");
}

function moveVariation(index, direction) {
  if (memberView) return;
  if (!Array.isArray(currentBatch)) return;

  const nextIndex = index + direction;
  if (nextIndex < 0 || nextIndex >= currentBatch.length) return;

  [currentBatch[index], currentBatch[nextIndex]] = [currentBatch[nextIndex], currentBatch[index]];

  if (activeBatch) activeBatch.exercises = currentBatch;
  renderExistingBatch();
  renderReview();
  updateSelectedCount();
}

function removeVariation(index) {
  if (memberView) return;
  if (!Array.isArray(currentBatch)) return;
  currentBatch.splice(index, 1);
  updateSelectedCount();
  if (batchMode === "edit") {
    renderExistingBatch();
  } else {
    renderReview();
  }
}

async function saveExistingBatch() {
  if (memberView) return;
  if (!editingBatchId) {
    alert("No batch selected.");
    return;
  }

  if (!Array.isArray(currentBatch) || currentBatch.length === 0) {
    alert("Add at least one variation before saving changes.");
    return;
  }

  if (usesBrowserStorage) {
    try {
      updateLocalBatch(editingBatchId, {
        name: editingBatchName,
        musicKey: currentBatchMusicKey,
        exercises: currentBatch
      });

      await loadSavedBatches();
      goHome();
    } catch (error) {
      alert(`Could not update batch. ${error.message}`);
    }
    return;
  }

  try {
    const response = await fetch(apiUrl(`/api/batches/${editingBatchId}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editingBatchName,
        musicKey: currentBatchMusicKey,
        exercises: currentBatch
      })
    });

    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Failed to update batch"));
    }

    await response.json();
    await loadSavedBatches();
    goHome();
  } catch (error) {
    console.error("Update error:", error);
    alert(`Could not update batch. ${error.message}`);
  }
}

async function deleteExistingBatch() {
  if (memberView) return;
  if (!editingBatchId) {
    alert("No batch selected.");
    return;
  }

  const ok = confirm(`Delete batch "${editingBatchName}"? This cannot be undone.`);
  if (!ok) return;

  if (usesBrowserStorage) {
    try {
      deleteLocalBatch(editingBatchId);

      activeBatch = null;
      activeBatchIndex = null;
      batchMode = "create";
      editingBatchId = null;
      editingBatchName = "";
      currentBatch = [];
      updateSelectedCount();

      await loadSavedBatches();
      goHome();
    } catch (error) {
      alert(`Could not delete batch. ${error.message}`);
    }
    return;
  }

  try {
    const response = await fetch(apiUrl(`/api/batches/${editingBatchId}`), {
      method: "DELETE"
    });

    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Failed to delete batch"));
    }

    activeBatch = null;
    activeBatchIndex = null;
    batchMode = "create";
    editingBatchId = null;
    editingBatchName = "";
    currentBatch = [];
    updateSelectedCount();

    await loadSavedBatches();
    goHome();
  } catch (error) {
    console.error("Delete error:", error);
    alert(`Could not delete batch. ${error.message}`);
  }
}


// -------- DUPLICATE BATCH --------

async function duplicateBatch() {
  if (memberView) return;
  if (!Array.isArray(currentBatch) || currentBatch.length === 0) {
    alert("Nothing to duplicate.");
    return;
  }

  const baseName = editingBatchName || (activeBatch ? activeBatch.name : "Batch");
  const newName = prompt("Enter new batch name:", `${baseName} Copy`);
  if (!newName || !newName.trim()) return;

  if (usesBrowserStorage) {
    createLocalBatch({
      name: newName.trim(),
      musicKey: currentBatchMusicKey,
      exercises: currentBatch
    });

    await loadSavedBatches();
    goHome();
    return;
  }

  try {
    const response = await fetch(apiUrl("/api/batches"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName.trim(),
        musicKey: currentBatchMusicKey,
        exercises: currentBatch
      })
    });

    if (!response.ok) {
      throw new Error(await readErrorMessage(response, "Failed to save batch"));
    }

    await response.json();
    await loadSavedBatches();
    goHome();
  } catch (error) {
    console.error("Duplicate error:", error);
    alert(`Could not duplicate batch. ${error.message}`);
  }
}

// -------- SEARCH --------

function filterExercises() {
  renderExercises();
}



function startWorkout(index = 0) {

  if (!activeBatch || !activeBatch.exercises?.length) {
    alert("No active batch found");
    return;
  }

  currentExerciseIndex = Number.isInteger(index) && index >= 0 && index < activeBatch.exercises.length ? index : 0;
  switchScreen("playerScreen");
  document.querySelector(".bottom-nav").classList.add("hidden");

  recordedVoice.prepare();
  if (recordedVoiceNeeded()) recordedVoice.preload(activeBatch.exercises);
  document.getElementById("voiceStatus").textContent = "";
  bgMusic.volume = 0.6;
  applyBatchMusic(activeBatch.musicKey);
  workoutActive = true;
  playMusicSafely();

  loadExercise();
}

function applyBatchMusic(musicKey) {
  if (!bgMusic) return;
  const selected = backgroundMusicOptions.find(o => o.key === musicKey) || backgroundMusicOptions[0];
  const nextSrc = selected ? selected.src : "assets/gym-beat.mp3";
  const desiredUrl = nextSrc ? new URL(nextSrc, window.location.href).href : "";
  if (nextSrc && bgMusic.currentSrc !== desiredUrl) {
    bgMusic.src = nextSrc;
    bgMusic.load();
  }
}

function syncBatchMusicUI() {
  const applyToSelect = (id) => {
    const el = document.getElementById(id);
    if (!el) return;

    el.innerHTML = "";
    backgroundMusicOptions.forEach(opt => {
      const option = document.createElement("option");
      option.value = opt.key;
      option.textContent = opt.label;
      el.appendChild(option);
    });

    el.value = currentBatchMusicKey || "energetic";
    el.onchange = () => {
      currentBatchMusicKey = el.value;
      if (activeBatch) activeBatch.musicKey = currentBatchMusicKey;
    };
  };

  applyToSelect("batchMusicSelect");
  applyToSelect("existingBatchMusicSelect");
}

function setupBgMusicFallback() {
  if (!bgMusic) return;
  bgMusic.addEventListener("error", () => {
    if (bgMusicLoadErrorShown) return;
    bgMusicLoadErrorShown = true;

    const fallback = "assets/gym-beat.mp3";
    console.warn("Background music failed to load. Falling back:", bgMusic.currentSrc);
    bgMusic.src = fallback;
    bgMusic.load();

    if (!isPaused) {
      const p = bgMusic.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }

    alert("Background music file not found. Falling back to Energetic track.");
  });
}


function cancelWorkoutTimers() {
  clearInterval(repInterval); clearInterval(loopInterval); clearInterval(restInterval);
  clearTimeout(introTimeout); clearTimeout(transitionTimeout);
  repInterval = loopInterval = restInterval = introTimeout = transitionTimeout = null;
  exerciseLastTickMs = null;
}

function playMusicSafely() {
  const promise = bgMusic?.play();
  promise?.catch?.(() => {});
}

function loadCurrentVideo() {
  if (!playerReady || !currentExercise || !workoutActive) return;
  const exercise = currentExercise;
  try {
    if (loadedVideoId === exercise.videoId) player.seekTo(exercise.start, true);
    else {
      player.loadVideoById({ videoId: exercise.videoId, startSeconds: exercise.start });
      loadedVideoId = exercise.videoId;
    }
    player.mute(); disableCaptions(player);
    if (isPaused) player.pauseVideo(); else player.playVideo();
    document.getElementById("playerVideoStatus").textContent = "";
  } catch (_) {
    document.getElementById("playerVideoStatus").textContent = "Video unavailable. Counting continues.";
  }
}

function loadExercise() {
  if (!workoutActive || !activeBatch?.exercises?.length) return;
  playbackGeneration++;
  cancelWorkoutTimers();
  cancelVoice();
  currentExercise = activeBatch.exercises[currentExerciseIndex];
  currentRep = exerciseElapsedMs = 0;
  exerciseCompleted = nextExerciseFlashShown = false;
  isPaused = false;
  workoutPhase = "intro";
  document.getElementById("pauseBtn").textContent = "Pause";
  document.getElementById("playerExerciseName").textContent = currentExercise.name;
  document.getElementById("variationIndex").textContent = (currentExerciseIndex + 1) + "/" + activeBatch.exercises.length;
  document.getElementById("repCounter").textContent = "0";
  document.getElementById("repTarget").textContent = currentExercise.reps;
  document.getElementById("exerciseProgressFill").style.width = "0%";
  document.getElementById("batchProgressFill").style.width = (currentExerciseIndex / activeBatch.exercises.length * 100) + "%";
  document.getElementById("playerVideoStatus").textContent = playerReady ? "" : "Video loading. Counting works independently.";
  hideNextExerciseFlash();
  loadCurrentVideo();
  loopInterval = setInterval(() => {
    if (!workoutActive || isPaused || !playerReady) return;
    try {
      if (player.getCurrentTime() >= currentExercise.end - .08) {
        player.seekTo(currentExercise.start, true); player.playVideo(); disableCaptions(player);
      }
    } catch (_) { /* A failed embed must not stop counting. */ }
  }, 100);
  announceExercise(currentExercise);
}

function announceExercise(exercise) {
  const generation = playbackGeneration;
  cancelVoice();
  workoutPhase = "intro";
  const start = () => {
    if (generation !== playbackGeneration || !workoutActive || isPaused || workoutPhase !== "intro") return;
    clearTimeout(introTimeout); introTimeout = null;
    cancelVoice();
    restoreMusic(); startCounting(exercise);
  };
  // Speech callbacks are unreliable on some browsers. Always provide a timed fallback.
  const fallbackMs = Math.min(6000, Math.max(2500, (exercise.name.trim().split(/\s+/).length + 3) * 400));
  // Recorded clips signal completion reliably; allow their network loading to
  // finish rather than cutting the announcement with the native-speech guard.
  introTimeout = setTimeout(start, recordedVoiceNeeded() ? 12000 : fallbackMs);
  duckMusic();
  speak(`${exercise.name}. ${exercise.reps} reps.`, 1, 1.2, {
    duck: false, restoreOnEnd: false, generation, announcement: true, onend: start,
  });
}

function duckMusic() { if (bgMusic) bgMusic.volume = .25; }
function restoreMusic() { if (bgMusic && workoutActive && !isPaused) bgMusic.volume = .6; }

function moveToNextExerciseAfterVoice() {
  const generation = playbackGeneration;
  const deadline = performance.now() + 2000;
  const wait = () => {
    if (generation !== playbackGeneration || !workoutActive || isPaused || workoutPhase !== "transition") return;
    if (performance.now() < deadline && voiceBusy()) {
      transitionTimeout = setTimeout(wait, 80); return;
    }
    transitionTimeout = setTimeout(() => {
      if (generation === playbackGeneration && workoutActive && !isPaused) nextExercise();
    }, 120);
  };
  wait();
}

function startCounting(exercise, isResume = false) {
  if (!workoutActive || isPaused || !exercise) return;
  workoutPhase = "work";
  if (!isResume) {
    currentExercise = exercise; currentRep = 1; exerciseElapsedMs = 0;
    document.getElementById("repCounter").textContent = "1";
    speak("1", 1.08, 1.2);
  }
  exerciseLastTickMs = performance.now();
  const generation = playbackGeneration;
  const beatDuration = Math.max(.5, Number(currentExercise.repTime)) * 1000;
  const totalDuration = beatDuration * currentExercise.reps;
  clearInterval(repInterval);
  repInterval = setInterval(() => {
    if (generation !== playbackGeneration || !workoutActive || isPaused) return;
    const now = performance.now();
    // Do not race through reps after an OS/browser suspension.
    exerciseElapsedMs += Math.min(250, Math.max(0, now - exerciseLastTickMs));
    exerciseLastTickMs = now;
    const elapsed = Math.min(exerciseElapsedMs, totalDuration);
    document.getElementById("exerciseProgressFill").style.width = (elapsed / totalDuration * 100) + "%";
    const next = activeBatch.exercises[currentExerciseIndex + 1];
    if (next && !nextExerciseFlashShown && totalDuration - elapsed <= 2500) {
      showNextExerciseFlash("Next: " + next.name); nextExerciseFlashShown = true;
    }
    const rep = Math.min(currentExercise.reps, Math.floor(elapsed / beatDuration) + 1);
    if (rep !== currentRep) {
      currentRep = rep;
      document.getElementById("repCounter").textContent = rep;
      if (!voiceBusy()) speak(String(rep), 1.08, 1.2);
    }
    if (elapsed >= totalDuration && !exerciseCompleted) {
      exerciseCompleted = true; workoutPhase = "transition";
      clearInterval(repInterval); repInterval = null;
      hideNextExerciseFlash(); moveToNextExerciseAfterVoice();
    }
  }, 50);
}

let preferRecordedVoice = /Android/i.test(navigator.userAgent);
let voiceGeneration = 0;
const activeUtterances = new Set();
const recordedVoice = window.createRecordedVoice({
  names: Object.keys(builtinVariations), aliases: variationAliases,
  onBlocked: () => {
    document.getElementById("voiceStatus").textContent = "Tap Play to enable spoken counting.";
    if (workoutActive && !isPaused) togglePause();
  },
  onError: () => { document.getElementById("voiceStatus").textContent = "Voice audio could not load. Check your connection; counting continues."; },
});
function recordedVoiceNeeded() {
  return preferRecordedVoice || !window.speechSynthesis || !window.SpeechSynthesisUtterance;
}
function cancelVoice() {
  voiceGeneration++;
  try { window.speechSynthesis?.cancel?.(); } catch (_) { /* Some WebViews expose an incomplete service. */ }
  activeUtterances.clear();
  recordedVoice.cancel();
}
function voiceBusy() { return recordedVoice.busy || !!(window.speechSynthesis?.speaking || window.speechSynthesis?.pending); }
function speak(text, pitch = 1, rate = 1, options = {}) {
  const generation = options.generation ?? playbackGeneration;
  const voiceToken = voiceGeneration;
  if (options.duck !== false) duckMusic();
  let finished = false;
  const complete = () => {
    if (finished) return; finished = true;
    if (generation !== playbackGeneration || voiceToken !== voiceGeneration || !workoutActive || isPaused) return;
    options.onend?.();
    if (options.restoreOnEnd !== false) restoreMusic();
  };
  if (recordedVoiceNeeded()) { recordedVoice.speak(text, complete, options.announcement ? rate : 1); return; }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate; utterance.pitch = pitch; utterance.volume = 1;
  const voices = speechSynthesis.getVoices();
  const voice = voices.find(v => v.lang === "en-IN") || voices.find(v => v.lang?.startsWith("en") && /female|zira/i.test(v.name)) || voices.find(v => v.lang?.startsWith("en"));
  utterance.lang = voice?.lang || "en-US";
  if (voice) utterance.voice = voice;
  utterance.onend = () => { activeUtterances.delete(utterance); complete(); };
  utterance.onerror = () => {
    activeUtterances.delete(utterance);
    if (generation !== playbackGeneration || voiceToken !== voiceGeneration || !workoutActive || isPaused || finished) return;
    preferRecordedVoice = true;
    if (workoutPhase === "intro") {
      playbackGeneration++;
      clearTimeout(introTimeout);
      cancelVoice();
      announceExercise(currentExercise);
      return;
    }
    recordedVoice.speak(text, complete, options.announcement ? rate : 1);
  };
  activeUtterances.add(utterance);
  try { speechSynthesis.resume?.(); speechSynthesis.speak(utterance); } catch (_) { utterance.onerror(); }
}

function togglePause() {
  if (!workoutActive || !currentExercise) return;
  const btn = document.getElementById("pauseBtn");
  if (!isPaused) {
    isPaused = true; playbackGeneration++;
    btn.textContent = "Play";
    clearInterval(repInterval); clearTimeout(introTimeout); clearTimeout(transitionTimeout);
    repInterval = introTimeout = transitionTimeout = null;
    cancelVoice();
    bgMusic?.pause(); player?.pauseVideo?.();
  } else {
    isPaused = false; btn.textContent = "Pause";
    recordedVoice.prepare();
    document.getElementById("voiceStatus").textContent = "";
    playMusicSafely(); restoreMusic(); player?.playVideo?.();
    if (workoutPhase === "intro") announceExercise(currentExercise);
    else if (workoutPhase === "transition") moveToNextExerciseAfterVoice();
    else startCounting(currentExercise, true);
  }
}

function nextExercise() {
  if (!workoutActive) return;
  if (currentExerciseIndex < activeBatch.exercises.length - 1) {
    currentExerciseIndex++; loadExercise();
  } else {
    quitWorkout(); alert("Workout Completed");
  }
}
function prevExercise() {
  if (workoutActive && currentExerciseIndex > 0) { currentExerciseIndex--; loadExercise(); }
}
function stopWorkoutPlayback() {
  workoutActive = false; playbackGeneration++;
  cancelWorkoutTimers();
  workoutPhase = "idle"; isPaused = false; loadedVideoId = null;
  cancelVoice(); hideNextExerciseFlash();
  player?.pauseVideo?.();
  bgMusic?.pause(); if (bgMusic) bgMusic.currentTime = 0;
  document.querySelector(".bottom-nav").classList.remove("hidden");
}
function quitWorkout() {
  stopWorkoutPlayback();
  renderExistingBatch(); switchScreen("existingBatchScreen");
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden && workoutActive && !isPaused) togglePause();
});


window.addEventListener("message", event => {
  if (!memberView || event.source !== window.parent) return;
  if (event.data?.type === "zenith-functional-close" && workoutActive) quitWorkout();
  if (event.data?.type === "zenith-functional-handshake") {
    window.parent.postMessage({ type: "zenith-functional-ready" }, "*");
    window.parent.postMessage({ type: "zenith-functional-playback", playing: workoutActive }, "*");
  }
});
document.addEventListener("keydown", event => {
  if (memberView && event.key === "Escape" && workoutActive) quitWorkout();
});
window.addEventListener("pagehide", () => { if (workoutActive) stopWorkoutPlayback(); });

function initializeApp() {
  if (memberView) {
    document.querySelector("#homeScreen h1").textContent = "Functional batches";
    document.querySelector("#homeScreen h2").textContent = "Choose a batch to view its variations and train with sound.";
    if (window.parent !== window) window.parent.postMessage({ type: "zenith-functional-ready" }, "*");
  }
  loadCustomVariations();
  setupBgMusicFallback();
  loadSavedBatches();
}
initializeApp();
