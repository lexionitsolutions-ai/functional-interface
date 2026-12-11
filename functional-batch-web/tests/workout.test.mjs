import test from "node:test";
import assert from "node:assert/strict";
import {
  WorkoutClock,
  youtubeId,
  validateExercise,
  duration,
} from "../workout.mjs";
import { readFileSync } from "node:fs";
const ex = {
  name: "Squat",
  videoId: "LBp7ez0VzaI",
  start: 10,
  end: 20,
  reps: 2,
  repTime: 1,
};
const batch = { name: "Test", rest_seconds: 2, exercises: [ex, ex] };
test("all preserved starter batches have valid exercise data", () => {
  const templates = JSON.parse(
    readFileSync(new URL("../seed-batches.json", import.meta.url), "utf8"),
  );
  for (const template of templates) {
    assert.ok(template.name);
    assert.ok(template.exercises.length <= 200);
    for (const exercise of template.exercises)
      assert.equal(validateExercise(exercise), "", exercise.name);
  }
});
test("countdown, each rep, final rep, rest and completion", () => {
  const engine = new WorkoutClock(batch);
  assert.equal(engine.tick(0).phase, "ready");
  assert.equal(engine.tick(3000).phase, "work");
  assert.equal(engine.tick(4000).rep, 1);
  assert.equal(engine.tick(5000).rep, 2);
  assert.equal(engine.tick(5800).phase, "rest");
  assert.equal(engine.index, 1);
  assert.equal(engine.tick(7800).phase, "work");
  assert.equal(engine.tick(9800).rep, 2);
  assert.equal(engine.tick(10600).phase, "done");
  assert.equal(engine.completed, 2);
});
test("pausing during countdown and reps freezes elapsed time", () => {
  const engine = new WorkoutClock(batch);
  engine.tick(0);
  engine.tick(1000);
  engine.pause(true);
  engine.tick(100000);
  engine.pause(false);
  assert.equal(engine.tick(200000).remaining, 2);
  engine.tick(202000);
  engine.tick(202500);
  engine.pause(true);
  engine.pause(false);
  engine.tick(300000);
  assert.equal(engine.tick(300500).rep, 1);
});
test("delayed ticks do not skip entire exercises; navigation resets safely", () => {
  const engine = new WorkoutClock(batch);
  engine.tick(0);
  engine.tick(999999);
  assert.equal(engine.index, 0);
  assert.equal(engine.phase, "work");
  engine.skip(-1);
  assert.equal(engine.index, 0);
  engine.skip(1);
  assert.equal(engine.index, 1);
  assert.equal(engine.phase, "ready");
  assert.equal(engine.elapsed, 0);
});
test("revisiting an exercise does not inflate completed session counts", () => {
  const engine = new WorkoutClock(batch);
  engine.tick(0);
  engine.tick(3000);
  engine.tick(5800);
  engine.skip(-1);
  engine.tick(6000);
  engine.tick(9000);
  engine.tick(11800);
  assert.equal(engine.completed, 1);
});
test("exercise validation rejects hostile hosts, malformed timing and fractional reps", () => {
  assert.equal(youtubeId("https://evil-youtube.com/watch?v=LBp7ez0VzaI"), "");
  assert.equal(youtubeId("https://youtu.be/LBp7ez0VzaI?t=10"), ex.videoId);
  assert.equal(
    youtubeId("https://www.youtube.com/shorts/LBp7ez0VzaI"),
    ex.videoId,
  );
  assert.equal(validateExercise(ex), "");
  assert.ok(validateExercise({ ...ex, end: 1 }));
  assert.ok(validateExercise({ ...ex, reps: 2.5 }));
  assert.ok(validateExercise({ ...ex, repTime: NaN }));
  assert.equal(duration(batch), 6);
});
