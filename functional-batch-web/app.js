import { createClient } from "@supabase/supabase-js";
import builtins from "./library.json";
import {
  musicOptions,
  youtubeId,
  validateExercise,
  duration,
  clock,
  WorkoutClock,
} from "./workout.mjs";

const $ = (id) => document.getElementById(id);
const state = {
  client: null,
  batches: [],
  variations: [],
  sessions: [],
  draft: null,
  dirty: false,
  exerciseIndex: null,
  variationId: null,
  variationMode: false,
  engine: null,
  timer: null,
  player: null,
  videoReady: false,
  wakeLock: null,
  busy: false,
  sessionRecord: null,
};
let noticeTimer;
function notify(message, error = false) {
  clearTimeout(noticeTimer);
  $("notice").textContent = message;
  $("notice").dataset.error = error;
  $("notice").hidden = false;
  noticeTimer = setTimeout(
    () => ($("notice").hidden = true),
    error ? 10000 : 5000,
  );
}
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function button(text, action, className = "") {
  const node = el("button", className, text);
  node.type = "button";
  node.addEventListener("click", () => run(action, node));
  return node;
}
async function run(action, node) {
  if (node?.disabled) return;
  if (node) node.disabled = true;
  try {
    await action();
  } catch (error) {
    console.error(error);
    notify(error.message || "Something went wrong. Please try again.", true);
  } finally {
    if (node) node.disabled = false;
  }
}
function bind(id, action) {
  $(id).addEventListener("click", () => run(action, $(id)));
}
function check(result) {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}
function showPage(id, force = false) {
  if (
    !force &&
    state.dirty &&
    !confirm("Leave this batch and discard unsaved changes?")
  )
    return false;
  for (const page of document.querySelectorAll(".page"))
    page.hidden = page.id !== id;
  document
    .querySelectorAll("[data-page]")
    .forEach((node) =>
      node.classList.toggle("active", node.dataset.page === id),
    );
  if (id !== "editor") state.dirty = false;
  window.scrollTo(0, 0);
  return true;
}
function empty(container, message) {
  container.replaceChildren(el("div", "empty", message));
}
function musicName(key) {
  return musicOptions.find((option) => option[0] === key)?.[1] || "Energetic";
}
function library() {
  return [
    ...state.variations.map((v) => ({
      name: v.name,
      videoId: v.video_id,
      start: Number(v.start_seconds),
      end: Number(v.end_seconds),
      id: v.id,
    })),
    ...builtins,
  ];
}
async function loadAll() {
  $("connection").textContent = "● Syncing…";
  try {
    const [batches, variations, sessions] = await Promise.all([
      state.client
        .from("fb_batches")
        .select("*")
        .is("owner_id", null)
        .order("updated_at", { ascending: false }),
      state.client
        .from("fb_variations")
        .select("*")
        .is("owner_id", null)
        .order("name"),
      state.client
        .from("fb_sessions")
        .select("*")
        .is("owner_id", null)
        .order("created_at", { ascending: false })
        .limit(100),
    ]);
    state.batches = check(batches);
    state.variations = check(variations);
    state.sessions = check(sessions);
    renderBatches();
    renderLibrary();
    renderHistory();
    $("connection").textContent = "● Connected to Supabase";
  } catch (error) {
    $("connection").textContent = "● Sync failed — click Refresh";
    throw error;
  }
}
function renderBatches() {
  $("stats").replaceChildren();
  for (const [label, value] of [
    ["SAVED BATCHES", state.batches.length],
    ["LIBRARY EXERCISES", library().length],
    ["RECENT SESSIONS", state.sessions.length],
  ]) {
    const card = el("div", "stat");
    card.append(
      el("span", "", label),
      el("strong", "", String(value).padStart(2, "0")),
    );
    $("stats").append(card);
  }
  const list = $("batchList");
  list.replaceChildren();
  if (!state.batches.length)
    return empty(
      list,
      "Your next class starts with a plan. Create a batch or load the starter batches.",
    );
  state.batches.forEach((batch, index) => {
    const card = el("article", "batch-card");
    const art = el("div", "batch-art");
    art.append(
      el("span", "", `FUNCTIONAL / ${String(index + 1).padStart(2, "0")}`),
      el("b", "", "↗"),
    );
    const body = el("div", "batch-card-body");
    body.append(
      el("h3", "", batch.name),
      el("p", "", batch.description || "Ready for your next session."),
    );
    const meta = el("div", "card-meta");
    meta.append(
      el("span", "", `${batch.exercises.length} exercises`),
      el("span", "", clock(duration(batch))),
      el("span", "", musicName(batch.music_key)),
    );
    const actions = el("div", "actions");
    actions.append(
      button("Edit batch", () => editBatch(batch)),
      button("▶ Start class", () => startWorkout(batch), "primary"),
    );
    body.append(meta, actions);
    card.append(art, body);
    list.append(card);
  });
}
function renderLibrary() {
  const list = $("libraryList");
  list.replaceChildren();
  const query = $("search").value.toLowerCase();
  library()
    .filter((ex) => ex.name.toLowerCase().includes(query))
    .forEach((ex) => {
      const card = el("article", "exercise-card");
      card.append(
        el("p", "eyebrow", ex.id ? "YOUR VARIATION" : "STUDIO LIBRARY"),
        el("h3", "", ex.name),
        el("p", "", `${clock(ex.start)} – ${clock(ex.end)} · looping clip`),
      );
      const actions = el("div", "actions");
      actions.append(
        button("Preview", () => openExercise(ex, { preview: true })),
      );
      if (ex.id) {
        actions.append(
          button("Edit", () => openExercise(ex, { variation: true })),
          button(
            "Delete",
            async () => {
              if (
                !confirm(
                  `Delete variation “${ex.name}”? Saved batches keep their exercise clips.`,
                )
              )
                return;
              check(
                await state.client
                  .from("fb_variations")
                  .delete()
                  .eq("id", ex.id),
              );
              await loadAll();
              notify("Variation deleted.");
            },
            "danger",
          ),
        );
      }
      card.append(actions);
      list.append(card);
    });
  if (!list.children.length)
    empty(list, "No matching exercises. Add a variation to grow your library.");
}
function renderHistory() {
  const list = $("historyList");
  list.replaceChildren();
  for (const session of state.sessions) {
    const row = el("article", "history-row");
    const info = el("div");
    info.append(
      el("h3", "", session.batch_name),
      el("p", "muted", new Date(session.created_at).toLocaleString()),
    );
    row.append(
      info,
      el(
        "span",
        "muted",
        `${session.completed_exercises}/${session.total_exercises} exercises · ${clock(session.duration_seconds)}`,
      ),
    );
    list.append(row);
  }
  if (!list.children.length)
    empty(
      list,
      "Completed sessions will appear here after your first workout.",
    );
}
function editBatch(batch = null) {
  if (!showPage("editor")) return;
  state.draft = batch
    ? structuredClone(batch)
    : {
        name: "",
        description: "",
        music_key: "energetic",
        rest_seconds: 10,
        exercises: [],
      };
  $("editorTitle").textContent = batch
    ? "Make it your own."
    : "Create a batch.";
  $("batchName").value = state.draft.name;
  $("batchDescription").value = state.draft.description;
  $("batchMusic").value = state.draft.music_key;
  $("batchRest").value = state.draft.rest_seconds;
  $("deleteBatch").hidden = !batch;
  $("duplicateBatch").hidden = !batch;
  state.dirty = false;
  renderSequence();
}
function syncDraft() {
  if (!state.draft) return;
  Object.assign(state.draft, {
    name: $("batchName").value.trim(),
    description: $("batchDescription").value.trim(),
    music_key: $("batchMusic").value,
    rest_seconds: Number($("batchRest").value),
  });
}
function draftPayload() {
  syncDraft();
  const d = state.draft;
  if (!d.name || d.name.length > 100)
    throw new Error("Give your batch a name (up to 100 characters).");
  if (!d.exercises.length || d.exercises.length > 200)
    throw new Error("A batch needs between 1 and 200 exercises.");
  if (
    !Number.isInteger(d.rest_seconds) ||
    d.rest_seconds < 0 ||
    d.rest_seconds > 300
  )
    throw new Error("Rest must be a whole number between 0 and 300 seconds.");
  for (const ex of d.exercises) {
    const error = validateExercise(ex);
    if (error) throw new Error(`${ex.name}: ${error}`);
  }
  return {
    name: d.name,
    description: d.description,
    music_key: d.music_key,
    rest_seconds: d.rest_seconds,
    exercises: d.exercises,
  };
}
function renderSequence() {
  syncDraft();
  const list = $("sequence");
  list.replaceChildren();
  const d = state.draft;
  $("editorSummary").textContent =
    `${d.exercises.length} exercises · ${clock(duration(d))} + countdowns`;
  d.exercises.forEach((ex, index) => {
    const row = el("article", "sequence-row");
    const details = el("div", "details");
    details.append(
      el("h3", "", ex.name),
      el(
        "p",
        "",
        `${ex.reps} reps × ${ex.repTime}s · ${clock(ex.reps * ex.repTime)}`,
      ),
    );
    const actions = el("div", "actions");
    const move = (direction) => {
      const target = index + direction;
      if (target < 0 || target >= d.exercises.length) return;
      [d.exercises[index], d.exercises[target]] = [
        d.exercises[target],
        d.exercises[index],
      ];
      state.dirty = true;
      renderSequence();
    };
    const up = button("↑", () => move(-1));
    up.setAttribute("aria-label", `Move ${ex.name} up`);
    up.disabled = index === 0;
    const down = button("↓", () => move(1));
    down.setAttribute("aria-label", `Move ${ex.name} down`);
    down.disabled = index === d.exercises.length - 1;
    actions.append(
      up,
      down,
      button("Edit", () => openExercise(ex, { index })),
      button("✕", () => {
        d.exercises.splice(index, 1);
        state.dirty = true;
        renderSequence();
      }),
    );
    row.append(
      el("span", "order", String(index + 1).padStart(2, "0")),
      details,
      actions,
    );
    list.append(row);
  });
  if (!d.exercises.length)
    empty(list, "Add exercises from the library to build your class sequence.");
}
function picker() {
  const list = $("pickerList");
  list.replaceChildren();
  library()
    .filter((ex) =>
      ex.name.toLowerCase().includes($("pickerSearch").value.toLowerCase()),
    )
    .forEach((ex) =>
      list.append(
        button(`${ex.name}  +`, () => {
          $("libraryDialog").close();
          openExercise(ex);
        }),
      ),
    );
  if (!list.children.length) empty(list, "No matching exercises.");
}
function openExercise(
  ex = {},
  { index = null, variation = false, preview = false } = {},
) {
  state.exerciseIndex = index;
  state.variationMode = variation;
  state.variationId = ex.id || null;
  $("exerciseTitle").textContent = variation
    ? ex.id
      ? "Edit variation"
      : "Add a variation"
    : preview
      ? "Preview exercise"
      : "Configure exercise";
  $("exerciseName").value = ex.name || "";
  $("exerciseVideo").value = ex.videoId || "";
  $("exerciseStart").value = ex.start ?? 0;
  $("exerciseEnd").value = ex.end ?? 10;
  $("exerciseReps").value = ex.reps ?? 10;
  $("exercisePace").value = ex.repTime ?? 2;
  $("exerciseError").textContent = "";
  $("clipPreview").replaceChildren();
  document
    .querySelectorAll(".batch-only")
    .forEach((node) => (node.hidden = variation || preview));
  $("exerciseSubmit").hidden = preview;
  $("exerciseSubmit").textContent = variation
    ? "Save variation"
    : index === null
      ? "Add to batch"
      : "Update exercise";
  $("exerciseDialog").showModal();
  if (preview) previewClip();
}
function formExercise() {
  return {
    name: $("exerciseName").value.trim(),
    videoId: youtubeId($("exerciseVideo").value),
    start: Number($("exerciseStart").value),
    end: Number($("exerciseEnd").value),
    reps: Number($("exerciseReps").value),
    repTime: Number($("exercisePace").value),
  };
}
function previewClip() {
  const ex = formExercise();
  const error = validateExercise(ex);
  if (error) {
    $("exerciseError").textContent = error;
    return;
  }
  $("exerciseError").textContent = "";
  const frame = el("iframe");
  frame.title = `${ex.name} preview`;
  frame.allow = "autoplay; encrypted-media; picture-in-picture";
  frame.allowFullscreen = true;
  frame.src = `https://www.youtube-nocookie.com/embed/${ex.videoId}?start=${Math.floor(ex.start)}&end=${Math.ceil(ex.end)}&rel=0`;
  $("clipPreview").replaceChildren(frame);
}
async function saveExercise(event) {
  event.preventDefault();
  if ($("exerciseSubmit").disabled) return;
  $("exerciseError").textContent = "";
  const ex = formExercise();
  const error = validateExercise(ex);
  if (error) {
    $("exerciseError").textContent = error;
    return;
  }
  $("exerciseSubmit").disabled = true;
  try {
    if (state.variationMode) {
      const payload = {
        name: ex.name,
        video_id: ex.videoId,
        start_seconds: ex.start,
        end_seconds: ex.end,
      };
      check(
        await (state.variationId
          ? state.client
              .from("fb_variations")
              .update(payload)
              .eq("id", state.variationId)
              .select()
              .single()
          : state.client
              .from("fb_variations")
              .insert(payload)
              .select()
              .single()),
      );
      await loadAll();
      notify("Variation saved to your library.");
    } else {
      if (state.exerciseIndex === null) {
        if (state.draft.exercises.length >= 200)
          throw new Error("A batch can have up to 200 exercises.");
        state.draft.exercises.push(ex);
      } else state.draft.exercises[state.exerciseIndex] = ex;
      state.dirty = true;
      renderSequence();
    }
    $("exerciseDialog").close();
  } catch (error) {
    $("exerciseError").textContent = error.message;
  } finally {
    $("exerciseSubmit").disabled = false;
  }
}
async function saveBatch() {
  const payload = draftPayload();
  check(
    await (state.draft.id
      ? state.client
          .from("fb_batches")
          .update(payload)
          .eq("id", state.draft.id)
          .eq("updated_at", state.draft.updated_at)
          .select()
          .single()
      : state.client.from("fb_batches").insert(payload).select().single()),
  );
  state.dirty = false;
  await loadAll();
  showPage("batches", true);
  notify("Batch saved. Ready when you are.");
}
async function importTemplates() {
  if (
    !confirm(
      "Add starter batches to your workspace? Existing batches will stay as they are.",
    )
  )
    return;
  const response = await fetch("/seed-batches.json");
  if (!response.ok) throw new Error("Could not load starter batches.");
  await importBatches(await response.json());
}
async function importBatches(items) {
  const existing = new Set(state.batches.map((batch) => batch.name));
  const payloads = items
    .filter((batch) => !existing.has(batch.name))
    .map((batch) => ({
      name: batch.name,
      description: batch.description || "",
      music_key: batch.music_key || batch.musicKey || "energetic",
      rest_seconds: batch.rest_seconds ?? 10,
      exercises: batch.exercises,
    }));
  for (const batch of payloads)
    for (const ex of batch.exercises) {
      const error = validateExercise(ex);
      if (error) throw new Error(`Import failed: ${error}`);
    }
  if (payloads.length)
    check(await state.client.from("fb_batches").insert(payloads));
  await loadAll();
  notify(`${payloads.length} batches imported.`);
}
async function importLocal() {
  const batches = JSON.parse(
    localStorage.getItem("functionalBatchLocalBatches") || "[]",
  );
  const variations = JSON.parse(
    localStorage.getItem("functionalBatchCustomVariations") || "{}",
  );
  if (!Array.isArray(batches) || !variations || typeof variations !== "object")
    throw new Error("Old browser data is not in a supported format.");
  if (!batches.length && !Object.keys(variations).length)
    return notify("No old data found in this browser on this address.");
  if (
    !confirm(
      `Import ${batches.length} batches and ${Object.keys(variations).length} variations into this account?`,
    )
  )
    return;
  if (batches.length) await importBatches(batches);
  const names = new Set(state.variations.map((ex) => ex.name.toLowerCase()));
  const payload = Object.entries(variations)
    .filter(([name]) => !names.has(name.toLowerCase()))
    .map(([name, ex]) => ({
      name,
      video_id: ex.id,
      start_seconds: ex.start,
      end_seconds: ex.end,
    }));
  if (payload.length)
    check(await state.client.from("fb_variations").insert(payload));
  await loadAll();
  notify("Browser data imported.");
}

// Playback: the timer never waits on speech callbacks or video readiness.
let videoPromise,
  previousSnapshot,
  startedAt,
  activeMilliseconds = 0,
  lastFrame,
  pendingSession;
const music = $("music");
function voice(text, priority = false) {
  if (!$("voiceEnabled").checked || !("speechSynthesis" in window)) return;
  if (priority) speechSynthesis.cancel();
  else if (speechSynthesis.speaking || speechSynthesis.pending) return;
  const utterance = new SpeechSynthesisUtterance(String(text));
  utterance.rate = 1.3;
  utterance.volume = 1;
  music.volume = Math.min(Number($("musicVolume").value), 0.18);
  utterance.onend = utterance.onerror = () => {
    music.volume = Number($("musicVolume").value);
  };
  speechSynthesis.speak(utterance);
}
async function playMusic() {
  try {
    await music.play();
    $("musicStatus").textContent = "";
  } catch {
    $("musicStatus").textContent =
      "Music is paused. Use Resume to enable audio.";
  }
}
function loadVideoApi() {
  if (videoPromise) return videoPromise;
  videoPromise = new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve();
    window.onYouTubeIframeAPIReady = resolve;
    const script = el("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => reject(new Error("Video service unavailable."));
    document.head.append(script);
    setTimeout(
      () => reject(new Error("Video service took too long to load.")),
      12000,
    );
  });
  return videoPromise;
}
async function setupVideo() {
  try {
    await loadVideoApi();
    if (!state.engine) return;
    if (state.player) {
      if (state.videoReady) loadCurrentVideo();
      return;
    }
    state.player = new window.YT.Player("youtubePlayer", {
      host: "https://www.youtube-nocookie.com",
      playerVars: {
        controls: 1,
        playsinline: 1,
        rel: 0,
        mute: 1,
        origin: location.origin,
      },
      events: {
        onReady: () => {
          state.videoReady = true;
          if (state.engine) loadCurrentVideo();
        },
        onError: () => {
          $("videoStatus").textContent =
            "This video cannot play here. Counting continues; edit the clip or skip the exercise.";
        },
      },
    });
  } catch (error) {
    $("videoStatus").textContent =
      `${error.message} Counting continues without video.`;
  }
}
function loadCurrentVideo() {
  if (!state.videoReady || !state.engine) return;
  const ex = state.engine.exercise;
  state.player.mute();
  state.player.loadVideoById({ videoId: ex.videoId, startSeconds: ex.start });
  if (state.engine.paused || state.engine.phase !== "work")
    state.player.pauseVideo();
  $("videoStatus").textContent =
    "Video demonstration · muted so you can hear every count";
}
async function acquireWakeLock() {
  try {
    if ("wakeLock" in navigator && !state.wakeLock) {
      const lock = await navigator.wakeLock.request("screen");
      state.wakeLock = lock;
      lock.addEventListener("release", () => {
        if (state.wakeLock === lock) state.wakeLock = null;
      });
    }
  } catch {
    /* browser may refuse */
  }
}
function startWorkout(batch, preview = false) {
  if (!batch.exercises?.length) throw new Error("Add an exercise first.");
  stopPlayback();
  state.engine = new WorkoutClock(batch);
  state.preview = preview;
  state.sessionRecord = null;
  pendingSession = null;
  previousSnapshot = null;
  lastFrame = null;
  activeMilliseconds = 0;
  startedAt = Date.now();
  $("workspace").hidden = true;
  $("player").hidden = false;
  $("playerBatch").textContent = batch.name;
  $("pauseWorkout").textContent = "Pause";
  music.src = `/assets/${musicOptions.find((option) => option[0] === batch.music_key)?.[2] || "gym-beat.mp3"}`;
  music.volume = Number($("musicVolume").value);
  playMusic();
  setupVideo();
  acquireWakeLock();
  renderWorkout(performance.now());
  state.timer = setInterval(() => renderWorkout(performance.now()), 50);
}
function renderWorkout(now) {
  const engine = state.engine;
  if (!engine) return;
  if (lastFrame !== null && !engine.paused)
    activeMilliseconds += Math.max(0, now - lastFrame);
  lastFrame = now;
  const snap = engine.tick(now);
  const ex = engine.exercise;
  if (snap.phase === "done") {
    completeWorkout();
    return;
  }
  const changed = !previousSnapshot || snap.index !== previousSnapshot.index;
  if (changed) {
    $("playerName").textContent = ex.name;
    loadCurrentVideo();
  }
  if (!snap.paused && (changed || snap.phase !== previousSnapshot?.phase)) {
    if (snap.phase === "work") {
      voice("Go", true);
      state.player?.playVideo?.();
    } else {
      state.player?.pauseVideo?.();
      voice(snap.phase === "rest" ? `Rest. Next, ${ex.name}` : ex.name, true);
    }
  }
  $("playerPosition").textContent =
    `${snap.index + 1} / ${engine.batch.exercises.length}`;
  $("phaseLabel").textContent = snap.paused
    ? "PAUSED"
    : snap.phase === "work"
      ? "EVERY REP COUNTS"
      : snap.phase === "rest"
        ? "REST & RESET"
        : "GET READY";
  $("repNumber").textContent =
    snap.phase === "work" ? snap.rep : Math.ceil(snap.remaining);
  $("repDescription").textContent =
    snap.phase === "work"
      ? `of ${ex.reps} reps · ${ex.repTime}s per rep`
      : snap.phase === "rest"
        ? `Up next: ${ex.name}`
        : "Find your starting position";
  $("remaining").textContent = clock(snap.remaining);
  $("sessionProgress").textContent =
    `${snap.index + 1} / ${engine.batch.exercises.length}`;
  $("exerciseProgress").value = Math.min(1, snap.progress);
  $("upNext").textContent = engine.batch.exercises[snap.index + 1]
    ? `UP NEXT / ${engine.batch.exercises[snap.index + 1].name}`
    : "FINAL EXERCISE / Finish strong.";
  if (
    !snap.paused &&
    snap.phase === "work" &&
    snap.rep > 0 &&
    snap.rep !== previousSnapshot?.rep
  )
    voice(snap.rep);
  if (
    state.videoReady &&
    !snap.paused &&
    snap.phase === "work" &&
    state.player.getCurrentTime?.() >= ex.end - 0.08
  ) {
    state.player.seekTo(ex.start, true);
    state.player.playVideo();
  }
  previousSnapshot = snap;
}
function setPaused(paused) {
  if (!state.engine) return;
  state.engine.pause(paused);
  lastFrame = null;
  $("pauseWorkout").textContent = paused ? "Resume" : "Pause";
  if (paused) {
    music.pause();
    window.speechSynthesis?.cancel();
    state.player?.pauseVideo?.();
  } else {
    playMusic();
    if (state.engine.phase === "work") state.player?.playVideo?.();
    acquireWakeLock();
  }
  renderWorkout(performance.now());
}
function stopPlayback() {
  clearInterval(state.timer);
  state.timer = null;
  music.pause();
  window.speechSynthesis?.cancel();
  state.player?.pauseVideo?.();
  state.engine = null;
  if (state.wakeLock) {
    state.wakeLock.release().catch(() => {});
    state.wakeLock = null;
  }
}
function leaveWorkout() {
  stopPlayback();
  $("player").hidden = true;
  $("workspace").hidden = false;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  showPage(state.preview ? "editor" : "batches", true);
}
async function saveSession() {
  if (!pendingSession) return;
  $("retrySession").hidden = true;
  try {
    check(
      await state.client
        .from("fb_sessions")
        .upsert(pendingSession, { onConflict: "id", ignoreDuplicates: true }),
    );
    pendingSession = null;
    $("completionSave").textContent = "Saved to your session history.";
    await loadAll();
  } catch {
    $("completionSave").textContent =
      "Could not save session history. Your workout is complete; retry when connected.";
    $("retrySession").hidden = false;
  }
}
function completeWorkout() {
  const engine = state.engine;
  const seconds = Math.round(activeMilliseconds / 1000);
  pendingSession = state.preview
    ? null
    : {
        id: crypto.randomUUID(),
        owner_id: null,
        batch_name: engine.batch.name,
        completed_exercises: engine.completed,
        total_exercises: engine.batch.exercises.length,
        duration_seconds: Math.min(172800, seconds),
      };
  $("completionText").textContent =
    `${engine.batch.name} · ${engine.completed} exercises · ${clock(seconds)}`;
  $("completionSave").textContent = state.preview
    ? "Preview complete. Save your batch when you are ready."
    : "Saving your session…";
  stopPlayback();
  voice("Session complete. Great work.", true);
  $("retrySession").hidden = true;
  $("completion").showModal();
  saveSession();
}

async function connectWorkspace() {
  $("startupRetry").hidden = true;
  $("startupMessage").textContent =
    "Connecting to the shared testing workspace...";
  try {
    const response = await fetch("/api/config", {
      signal: AbortSignal.timeout(15000),
    });
    const config = await response.json();
    if (!response.ok || !config.configured)
      throw new Error(
        "The workspace is not configured. Please contact the app owner.",
      );
    state.client = createClient(config.url, config.publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storageKey: "functional-batch-public-testing",
      },
    });
    await loadAll();
    $("startup").hidden = true;
    $("workspace").hidden = false;
  } catch (error) {
    $("startupMessage").textContent =
      `Could not open the workspace. ${error.message}`;
    $("startupRetry").hidden = false;
  }
}
async function init() {
  document
    .querySelectorAll("[data-close]")
    .forEach((node) =>
      node.addEventListener("click", () => $(node.dataset.close).close()),
    );
  $("exerciseDialog").addEventListener("close", () =>
    $("clipPreview").replaceChildren(),
  );
  document
    .querySelectorAll("[data-page]")
    .forEach((node) =>
      node.addEventListener("click", () => showPage(node.dataset.page)),
    );
  for (const [key, label] of musicOptions) {
    const option = el("option", "", label);
    option.value = key;
    $("batchMusic").append(option);
  }
  bind("newBatch", () => editBatch());
  bind("backFromEditor", () => showPage("batches"));
  bind("saveBatch", saveBatch);
  for (const id of ["batchName", "batchDescription", "batchMusic", "batchRest"])
    $(id).addEventListener("input", () => {
      state.dirty = true;
      renderSequence();
    });
  bind("addExercise", () => {
    picker();
    $("libraryDialog").showModal();
  });
  $("pickerSearch").addEventListener("input", picker);
  $("search").addEventListener("input", renderLibrary);
  bind("newVariation", () => openExercise({}, { variation: true }));
  $("exerciseForm").addEventListener("submit", saveExercise);
  bind("previewClip", previewClip);
  bind("refresh", loadAll);
  bind("importTemplates", importTemplates);
  bind("importLocal", importLocal);
  bind("duplicateBatch", async () => {
    const payload = draftPayload();
    payload.name = `${payload.name.slice(0, 94)} Copy`;
    check(await state.client.from("fb_batches").insert(payload));
    await loadAll();
    notify("Batch duplicated.");
  });
  bind("deleteBatch", async () => {
    if (!confirm(`Delete “${state.draft.name}”?`)) return;
    check(
      await state.client.from("fb_batches").delete().eq("id", state.draft.id),
    );
    state.dirty = false;
    await loadAll();
    showPage("batches", true);
    notify("Batch deleted.");
  });
  bind("previewBatch", () => startWorkout(draftPayload(), true));
  bind("pauseWorkout", () => setPaused(!state.engine?.paused));
  for (const [id, direction] of [
    ["previousExercise", -1],
    ["nextExercise", 1],
  ])
    bind(id, () => {
      if (!state.engine) return;
      state.engine.skip(direction);
      previousSnapshot = null;
      window.speechSynthesis?.cancel();
    });
  bind("quitWorkout", () => {
    if (
      confirm("End this session? Incomplete sessions are not added to history.")
    )
      leaveWorkout();
  });
  bind("finishSession", () => {
    $("completion").close();
    leaveWorkout();
  });
  bind("retrySession", saveSession);
  $("completion").addEventListener("cancel", (event) => {
    event.preventDefault();
    $("completion").close();
    leaveWorkout();
  });
  bind("fullscreen", async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if ($("player").requestFullscreen)
      await $("player").requestFullscreen();
  });
  $("musicVolume").addEventListener(
    "input",
    () => (music.volume = Number($("musicVolume").value)),
  );
  $("voiceEnabled").addEventListener("change", () => {
    if (!$("voiceEnabled").checked) window.speechSynthesis?.cancel();
    music.volume = Number($("musicVolume").value);
  });
  music.addEventListener(
    "error",
    () =>
      ($("musicStatus").textContent =
        "Music could not load. Counting continues without music."),
  );
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.engine && !state.engine.paused) {
      setPaused(true);
      notify("Session paused while the app was in the background.");
    }
  });
  window.addEventListener("offline", () => {
    $("connection").textContent = "● Offline";
    notify(
      "You are offline. Playback can continue; saving needs a connection.",
      true,
    );
  });
  window.addEventListener("online", () => {
    if (state.client) run(loadAll);
  });
  window.addEventListener("beforeunload", (event) => {
    if (state.dirty || state.engine) {
      event.preventDefault();
      event.returnValue = "";
    }
  });
  bind("startupRetry", connectWorkspace);
  await connectWorkspace();
}
init().catch((error) => {
  $("startupMessage").textContent = error.message;
  notify(error.message, true);
});
