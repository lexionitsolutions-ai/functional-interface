export const musicOptions = [
  ["energetic", "Energetic", "gym-beat.mp3"],
  ["peaceful", "Peaceful", "peaceful.mp3"],
  ["meditation", "Meditation", "meditation.mp3"],
  ["yoga", "Yoga", "yoga.mp3"],
  ["nature", "Nature", "nature.mp3"],
];
export function youtubeId(value) {
  const raw = String(value).trim();
  if (/^[\w-]{11}$/.test(raw)) return raw;
  try {
    const url = new URL(raw);
    if (!["https:", "http:"].includes(url.protocol)) return "";
    const host = url.hostname.replace(/^www\./, "");
    let id = "";
    if (host === "youtu.be") id = url.pathname.split("/")[1];
    if (["youtube.com", "m.youtube.com", "youtube-nocookie.com"].includes(host))
      id =
        url.searchParams.get("v") ||
        (/^\/(embed|shorts|live)\//.test(url.pathname)
          ? url.pathname.split("/")[2]
          : "");
    return /^[\w-]{11}$/.test(id || "") ? id : "";
  } catch {
    return "";
  }
}
export function validateExercise(ex) {
  if (
    !ex ||
    typeof ex.name !== "string" ||
    !ex.name.trim() ||
    ex.name.length > 100
  )
    return "Enter an exercise name (up to 100 characters).";
  if (!/^[\w-]{11}$/.test(ex.videoId || ""))
    return "Enter a valid YouTube URL or video ID.";
  if (![ex.start, ex.end, ex.reps, ex.repTime].every(Number.isFinite))
    return "Enter valid numbers for timing and repetitions.";
  if (ex.start < 0 || ex.end <= ex.start || ex.end > 86400)
    return "The clip end must follow its start and be within 24 hours.";
  if (!Number.isInteger(ex.reps) || ex.reps < 1 || ex.reps > 1000)
    return "Repetitions must be a whole number from 1 to 1,000.";
  if (ex.repTime < 0.5 || ex.repTime > 60)
    return "Seconds per rep must be between 0.5 and 60.";
  return "";
}
export function duration(batch) {
  return (
    batch.exercises.reduce((sum, ex) => sum + ex.reps * ex.repTime, 0) +
    Math.max(0, batch.exercises.length - 1) * (batch.rest_seconds || 0)
  );
}
export function clock(seconds) {
  const n = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
}
export class WorkoutClock {
  constructor(batch) {
    this.batch = structuredClone(batch);
    this.index = 0;
    this.phase = "ready";
    this.elapsed = 0;
    this.last = null;
    this.paused = false;
    this.completed = 0;
    this.completedIndices = new Set();
  }
  get exercise() {
    return this.batch.exercises[this.index];
  }
  get limit() {
    return this.phase === "ready"
      ? 3
      : this.phase === "rest"
        ? this.batch.rest_seconds
        : this.exercise.reps * this.exercise.repTime;
  }
  tick(now) {
    if (this.paused || this.phase === "done") {
      this.last = null;
      return this.snapshot();
    }
    if (this.last !== null) this.elapsed += Math.max(0, now - this.last) / 1000;
    this.last = now;
    // Keep the final rep visible briefly before transitioning to the next phase.
    if (this.elapsed >= this.limit + (this.phase === "work" ? 0.75 : 0)) {
      this.elapsed = 0;
      if (this.phase === "ready" || this.phase === "rest") this.phase = "work";
      else {
        this.completedIndices.add(this.index);
        this.completed = this.completedIndices.size;
        if (this.index === this.batch.exercises.length - 1) this.phase = "done";
        else {
          this.index++;
          this.phase = this.batch.rest_seconds > 0 ? "rest" : "ready";
        }
      }
    }
    return this.snapshot();
  }
  pause(value) {
    this.paused = value;
    this.last = null;
  }
  skip(direction) {
    this.index = Math.max(
      0,
      Math.min(this.batch.exercises.length - 1, this.index + direction),
    );
    this.phase = "ready";
    this.elapsed = 0;
    this.last = null;
  }
  snapshot() {
    return {
      index: this.index,
      phase: this.phase,
      paused: this.paused,
      rep:
        this.phase === "work"
          ? Math.min(
              this.exercise.reps,
              Math.floor(this.elapsed / this.exercise.repTime),
            )
          : 0,
      remaining: Math.max(0, this.limit - this.elapsed),
      progress:
        this.phase === "done"
          ? 1
          : this.phase === "work"
            ? this.elapsed / this.limit
            : 0,
    };
  }
}
