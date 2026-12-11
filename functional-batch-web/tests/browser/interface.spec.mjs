import { test, expect } from "@playwright/test";

const exercise = (name, start = 94, end = 100) => ({ name, videoId: "LBp7ez0VzaI", start, end, reps: 2, repTime: .5 });
const seed = { _id: "11111111-1111-4111-8111-111111111111", name: "Test class", musicKey: "energetic", exercises: [exercise("Shoulder Tap"), exercise("Hip Rotation", 51, 74), exercise("Plank Hold", 426, 432)] };

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-11T06:30:00Z") });
  await page.clock.pauseAt(new Date("2026-12-11T06:30:01Z"));
  await page.addInitScript(() => {
    window.__spoken = [];
    window.__utterances = [];
    window.__audioClips = [];
    Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
      speaking: false, pending: false, getVoices: () => [], cancel() {},
      speak(utterance) {
        window.__spoken.push(utterance.text); window.__utterances.push(utterance);
        if (!window.__holdSpeech) setTimeout(() => utterance.onend?.(), 20);
      },
    } });
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/assets/voice/')) {
        window.__recordedAudio = this;
        window.__audioClips.push(this.src);
        const ended = this.onended;
        if (!window.__holdRecordedAudio) setTimeout(() => ended?.call(this), 20);
      }
      return Promise.resolve();
    };
    HTMLMediaElement.prototype.pause = function () {};
    HTMLMediaElement.prototype.load = function () {};
  });
  let batches = structuredClone([seed]);
  await page.route("**/api/batches{,/**}", async route => {
    const request = route.request();
    const id = new URL(request.url()).pathname.split("/")[3];
    let data;
    if (request.method() === "GET") data = batches;
    if (request.method() === "POST") { data = { ...request.postDataJSON(), _id: crypto.randomUUID() }; batches.push(data); }
    if (request.method() === "PUT") { data = { ...request.postDataJSON(), _id: id }; batches = batches.map(row => row._id === id ? data : row); }
    if (request.method() === "DELETE") { batches = batches.filter(row => row._id !== id); data = { message: "Batch deleted" }; }
    await route.fulfill({ status: request.method() === "POST" ? 201 : 200, json: data });
  });
  await page.route("https://www.youtube.com/iframe_api", route => route.fulfill({ contentType: "text/javascript", body: `
    window.__players = [];
    window.YT = { Player: class {
      constructor(target, options) {
        this.options=options; this.calls=[]; this.time=0; this.state=2; this.modules=['captions'];
        let element = typeof target==='string' ? document.getElementById(target) : target;
        if (element.tagName !== 'IFRAME') { const frame=document.createElement('iframe'); frame.id=element.id; frame.title='Workout demonstration'; element.replaceWith(frame); element=frame; }
        this.element=element; window.__players.push(this);
        setTimeout(()=>options.events?.onReady?.({target:this}),0);
      }
      mute(){this.calls.push('mute')}
      getOptions(){return this.modules}
      setOption(...args){this.calls.push(['setOption',...args])}
      unloadModule(name){this.calls.push(['unloadModule',name]);this.modules=[]}
      getCurrentTime(){return this.time}
      seekTo(time){this.time=time;this.calls.push(['seek',time])}
      playVideo(){this.state=1;this.calls.push('play')}
      pauseVideo(){this.state=2;this.calls.push('pause')}
      loadVideoById(data){this.video=data;this.time=data.startSeconds;this.calls.push(['load',data]);this.options.events?.onStateChange?.({target:this,data:1})}
      destroy(){this.element.remove()}
    }};
    onYouTubeIframeAPIReady();
  ` }));
  await page.route("https://www.youtube.com/embed/**", route => route.fulfill({ contentType: "text/html", body: "<body style='background:#172554;color:white'>Video preview</body>" }));
  page.on("pageerror", error => { throw error; });
});

async function open(page) {
  await page.goto("/");
  await page.clock.runFor(50);
  await expect(page.locator("#batchList")).toContainText("Test class");
}
async function play(page) {
  await open(page);
  await page.locator("#batchList .card").click();
  await page.locator('#existingBatchScreen button[onclick="startWorkout()"]').click();
  await page.clock.runFor(50);
}
async function add(page, name) {
  await page.locator(`.exercise-item[data-exercise="${name}"] button`).click();
  await page.locator('#popup button[onclick="addToBatch()"]').click();
}

test("32 clips have the supplied sections and exact timeline, with two separate Toe Touch clips", async ({ page }) => {
  await open(page);
  await page.locator('.card[onclick="openVideoLibrary()"]').click();
  await expect(page.locator("#exerciseList .exercise-item")).toHaveCount(32);
  const groups = page.locator(".exercise-section");
  await expect(groups.nth(0).locator(".exercise-item")).toHaveCount(6);
  await expect(groups.nth(1).locator(".exercise-item")).toHaveCount(15);
  await expect(groups.nth(2).locator(".exercise-item")).toHaveCount(11);
  await expect(page.locator('[data-exercise="Toe Touch (Warm-up)"]')).toContainText("01:25 – 01:30");
  await expect(page.locator('[data-exercise="Toe Touch"]')).toContainText("05:18 – 05:27");
  await expect(page.locator('[data-exercise="Leg Raises"]')).toContainText("06:27 – 06:33");
  await expect(page.locator('[data-exercise="Side Plank"]')).toContainText("07:17 – 07:24");
  await page.locator("#searchInput").fill("warm-up");
  await page.locator("#searchInput").press("x");
  await page.locator("#searchInput").fill("warm-up");
  await page.evaluate(() => filterExercises());
  await expect(page.locator("#exerciseList .exercise-item")).toHaveCount(6);
  await page.locator("#searchInput").fill("nonexistent");
  await page.evaluate(() => filterExercises());
  await expect(page.locator("#exerciseList")).toHaveText("No exercises match your search.");
});

test("selection stays on the right or bottom; duplicates, editing, removal and review retain order", async ({ page }) => {
  await open(page);
  await page.locator('.card.primary[onclick="startCreateBatch()"]').click();
  await add(page, "Wrist Curls"); await add(page, "Shoulder Tap"); await add(page, "Wrist Curls");
  await expect(page.locator("#selectedExercises li")).toHaveCount(3);
  await page.getByRole("button", { name: "Edit Shoulder Tap at position 2", exact: true }).click();
  await page.locator("#popupReps").fill("5");
  await page.locator('#popup button[onclick="addToBatch()"]').click();
  await expect(page.locator("#selectedExercises li").nth(1)).toContainText("5 reps");
  await page.getByRole("button", { name: "Remove Wrist Curls at position 1", exact: true }).click();
  await expect(page.locator("#selectionTotal")).toHaveText("2");
  for (const viewport of [{width:1440,height:900},{width:844,height:390},{width:390,height:844},{width:360,height:640}]) {
    await page.setViewportSize(viewport);
    await page.clock.runFor(350);
    const list = await page.locator("#exerciseList").boundingBox();
    const panel = await page.locator("#batchSelection").boundingBox();
    if (viewport.width > viewport.height) expect(panel.x).toBeGreaterThan(list.x + list.width);
    else expect(panel.y).toBeGreaterThan(viewport.height / 2);
    await expect(page.locator("#libraryContinueBtn")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({path:`artifacts/library-${viewport.width}.png`});
  }
  await page.locator("#libraryContinueBtn").click();
  await expect(page.locator("#reviewList .exercise-item").first()).toContainText("Shoulder Tap");
  await page.locator("#reviewList .exercise-item").first().getByRole("button", {name:"Down",exact:true}).click();
  await expect(page.locator("#reviewList .exercise-item").first()).toContainText("Wrist Curls");
});

test("batch save, refresh, add, edit, duplicate and delete work through the API", async ({ page }) => {
  await open(page);
  await page.locator('.card.primary[onclick="startCreateBatch()"]').click();
  await add(page,"Hip Rotation");
  await page.locator("#libraryContinueBtn").click();
  page.once("dialog", dialog=>dialog.accept("New class"));
  await page.locator('#reviewScreen button[onclick="saveBatch()"]').click();
  await expect(page.locator("#homeScreen.active")).toBeVisible();
  await page.reload(); await page.clock.runFor(50);
  await page.locator("#batchList .card").filter({hasText:"New class"}).click();
  await page.locator('#existingBatchScreen button[onclick="openVideoLibraryFromExisting()"]').click();
  await add(page,"Leg Raises"); await page.locator("#libraryContinueBtn").click();
  await page.locator("#existingBatchList .exercise-item").first().getByRole("button",{name:"Edit",exact:true}).click();
  await page.locator("#popupName").fill("Coach's Hip Rotation");
  await page.locator('#popup button[onclick="addToBatch()"]').click();
  await page.locator('#existingBatchScreen button[onclick="saveExistingBatch()"]').click();
  await expect(page.locator("#homeScreen.active")).toBeVisible();
  await page.locator("#batchList .card").filter({hasText:"New class"}).click();
  await expect(page.locator("#existingBatchList")).toContainText("Coach's Hip Rotation");
  await expect(page.locator("#existingBatchList .exercise-item")).toHaveCount(2);
  page.once("dialog",dialog=>dialog.accept("Copy class"));
  await page.locator('#existingBatchScreen button[onclick="duplicateBatch()"]').click();
  await page.locator("#batchList .card").filter({hasText:"Copy class"}).click();
  page.once("dialog",dialog=>dialog.accept());
  await page.locator('#existingBatchScreen button[onclick="deleteExistingBatch()"]').click();
  await expect(page.locator("#homeScreen.active")).toBeVisible();
  await expect(page.locator("#batchList")).not.toContainText("Copy class");
  await expect(page.locator("#batchList")).toContainText("New class");
});

test("pause during introduction resumes the correct exercise; stale speech cannot restart counting", async ({ page }) => {
  await open(page); await page.evaluate(()=>{window.__holdSpeech=true});
  await page.locator("#batchList .card").click();
  await page.locator('#existingBatchScreen button[onclick="startWorkout()"]').click();
  await page.locator("#pauseBtn").click();
  await page.evaluate(()=>window.__utterances.forEach(u=>u.onend?.()));
  await page.clock.runFor(14000);
  await expect(page.locator("#repCounter")).toHaveText("0");
  await expect(page.locator("#pauseBtn")).toHaveText("Play");
  await page.evaluate(()=>{window.__holdSpeech=false});
  await page.locator("#pauseBtn").click(); await page.clock.runFor(600);
  await expect(page.locator("#repCounter")).toHaveText("2");
  await expect(page.locator("#playerExerciseName")).toHaveText("Shoulder Tap");
});

test("pause freezes reps and the video loop; next/previous cancel old work and quit stops all playback", async ({ page }) => {
  await play(page); await page.clock.runFor(550);
  await expect(page.locator("#repCounter")).toHaveText("2");
  await page.locator("#pauseBtn").click();
  await page.evaluate(()=>{window.__players[0].time=100});
  const calls=await page.evaluate(()=>window.__players[0].calls.length);
  await page.clock.runFor(5000);
  expect(await page.evaluate(()=>window.__players[0].calls.length)).toBe(calls);
  await expect(page.locator("#repCounter")).toHaveText("2");
  await page.locator("#pauseBtn").click();
  await page.locator('button[onclick="nextExercise()"]').click();
  await expect(page.locator("#playerExerciseName")).toHaveText("Hip Rotation");
  await page.clock.runFor(50);
  await page.locator('button[onclick="prevExercise()"]').click();
  await page.clock.runFor(50);
  await expect(page.locator("#playerExerciseName")).toHaveText("Shoulder Tap");
  await page.locator('button[onclick="quitWorkout()"]').click();
  const stopped=await page.evaluate(()=>window.__players[0].calls.length);
  await page.clock.runFor(20000);
  expect(await page.evaluate(()=>window.__players[0].calls.length)).toBe(stopped);
  await expect(page.locator("#existingBatchScreen.active")).toBeVisible();
});

test("automatic progression completes every exercise once and returns to the batch", async ({ page }) => {
  await play(page);
  await page.clock.runFor(1150);
  await expect(page.locator("#playerExerciseName")).toHaveText("Hip Rotation");
  await page.clock.runFor(1200);
  await expect(page.locator("#playerExerciseName")).toHaveText("Plank Hold");
  page.once("dialog",dialog=>{expect(dialog.message()).toBe("Workout Completed"); return dialog.accept()});
  await page.clock.runFor(1300);
  await expect(page.locator("#existingBatchScreen.active")).toBeVisible();
  expect(await page.evaluate(()=>window.__spoken.filter(text=>text.endsWith("reps.")))).toEqual(["Shoulder Tap. 2 reps.","Hip Rotation. 2 reps.","Plank Hold. 2 reps."]);
});

test("stale automatic transitions cannot skip a workout after a manual next", async ({ page }) => {
  await play(page);
  await page.clock.runFor(1000);
  await page.locator('button[onclick="nextExercise()"]').click();
  await page.clock.runFor(250);
  await expect(page.locator("#playerExerciseName")).toHaveText("Hip Rotation");
  await expect(page.locator("#repCounter")).toHaveText("1");
});

test("captions are disabled again when the player module changes, and in previews", async ({ page }) => {
  await play(page);
  expect(await page.evaluate(()=>window.__players[0].calls)).toContainEqual(["unloadModule","captions"]);
  await page.evaluate(()=>{ const p=window.__players[0]; p.modules=['captions'];p.options.events.onApiChange({target:p}); });
  expect(await page.evaluate(()=>window.__players[0].calls.filter(call=>call[0]==='unloadModule').length)).toBe(2);
  await page.locator('button[onclick="quitWorkout()"]').click();
  await page.locator("#existingBatchList .exercise-item").first().getByRole("button",{name:"Edit",exact:true}).click();
  await page.locator('button[onclick="previewPopupVariation()"]').click();
  await page.clock.runFor(50);
  expect(await page.evaluate(()=>window.__players[1].calls)).toContainEqual(["unloadModule","captions"]);
  await page.locator('#popup button[onclick="closePopup()"]').click();
  await expect(page.locator("#popupPreview")).toHaveClass(/hidden/);
});

test("missing video, failed speech and blocked music never stall workout controls", async ({ page }) => {
  await page.route("https://www.youtube.com/iframe_api",route=>route.abort());
  await open(page);
  await page.evaluate(()=>{Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true});HTMLMediaElement.prototype.play=()=>Promise.reject(new Error('Autoplay blocked'))});
  await page.locator("#batchList .card").click();
  await page.locator('#existingBatchScreen button[onclick="startWorkout()"]').click();
  await page.clock.runFor(750);
  await expect(page.locator("#repCounter")).toHaveText("2");
  await page.locator("#pauseBtn").click(); await page.clock.runFor(5000);
  await expect(page.locator("#repCounter")).toHaveText("2");
  await page.locator('button[onclick="nextExercise()"]').click();
  await expect(page.locator("#playerExerciseName")).toHaveText("Hip Rotation");
});

test("failed saves keep the draft and validation prevents invalid repetitions", async ({ page }) => {
  await open(page); await page.locator('.card.primary[onclick="startCreateBatch()"]').click();
  await page.locator('[data-exercise="Shoulder Tap"] button').click();
  await page.locator("#popupReps").fill("1.5");
  page.once("dialog",dialog=>dialog.accept());
  await page.locator('#popup button[onclick="addToBatch()"]').click();
  await expect(page.locator("#popup")).not.toHaveClass(/hidden/);
  await page.locator("#popupReps").fill("2");
  await page.locator('#popup button[onclick="addToBatch()"]').click();
  await page.locator("#libraryContinueBtn").click();
  await page.route("**/api/batches",route=>route.request().method()==='POST'?route.fulfill({status:500,json:{message:'Temporary database issue'}}):route.fallback());
  page.on("dialog",dialog=>dialog.accept(dialog.type()==='prompt' ? "Retry class" : undefined));
  await page.locator('#reviewScreen button[onclick="saveBatch()"]').click();
  await expect(page.locator("#reviewScreen.active")).toBeVisible();
  await expect(page.locator("#reviewList")).toContainText("Shoulder Tap");
});

test("custom variations persist, preview and add safely, then can be deleted", async ({ page }) => {
  await open(page);
  await page.locator('.nav-item[onclick="openAddVariationScreen()"]').click();
  await page.locator("#variationNameInput").fill("Coach's stretch <demo>");
  await page.locator("#variationYoutubeInput").fill("https://www.youtube.com/watch?v=LBp7ez0VzaI");
  await page.locator("#variationStartInput").fill("00:10");
  await page.locator("#variationDurationInput").fill("00:06");
  page.once("dialog",dialog=>dialog.accept());
  await page.locator('button[onclick="saveCustomVariation()"]').click();
  await expect(page.locator(".exercise-section").last()).toContainText("My Variations (1)");
  await page.reload(); await page.clock.runFor(50);
  await page.locator('.card[onclick="openVideoLibrary()"]').click();
  const custom=page.locator(".exercise-item").filter({hasText:"Coach's stretch <demo>"});
  await expect(custom).toContainText("00:10 – 00:16");
  await custom.getByRole("button").click();
  await page.locator('button[onclick="previewPopupVariation()"]').click();
  await page.clock.runFor(50);
  await page.locator('button[onclick="previewPopupVariation()"]').click();
  await page.clock.runFor(50);
  await expect(page.locator("#popupPreviewFrame")).toHaveCount(1);
  await page.locator('#popup button[onclick="addToBatch()"]').click();
  await expect(page.locator("#selectedExercises")).toContainText("Coach's stretch <demo>");
  await page.locator("#libraryContinueBtn").click();
  await page.locator("#reviewList .exercise-item").getByRole("button",{name:"Edit",exact:true}).click();
  await expect(page.locator("#popupName")).toHaveValue("Coach's stretch <demo>");
  await page.locator('#popup button[onclick="closePopup()"]').click();
  await page.locator('.nav-item[onclick="openAddVariationScreen()"]').click();
  page.on("dialog",dialog=>dialog.accept());
  await page.locator('button[onclick="deleteCustomVariation()"]').click();
  await page.locator('.nav-item[onclick="goHome()"]').click();
  await page.locator('.card[onclick="openVideoLibrary()"]').click();
  await expect(page.locator("#exerciseList .exercise-item")).toHaveCount(32);
});

test("speech that never finishes uses the timed fallback instead of stalling", async ({ page }) => {
  await open(page); await page.evaluate(()=>{window.__holdSpeech=true});
  await page.locator("#batchList .card").click();
  await page.locator('#existingBatchScreen button[onclick="startWorkout()"]').click();
  await page.clock.runFor(2600);
  await expect(page.locator("#repCounter")).toHaveText("1");
  await page.locator("#pauseBtn").click();
  await page.clock.runFor(10000);
  await expect(page.locator("#repCounter")).toHaveText("1");
});

test("late video readiness and embed errors do not reset the workout or pause", async ({ page }) => {
  await play(page); await page.clock.runFor(550);
  await page.locator("#pauseBtn").click();
  await page.evaluate(()=>{
    const player=window.__players[0];
    player.options.events.onReady({target:player});
    player.options.events.onError({target:player,data:150});
  });
  await expect(page.locator("#repCounter")).toHaveText("2");
  await expect(page.locator("#pauseBtn")).toHaveText("Play");
  await expect(page.locator("#playerVideoStatus")).toContainText("Video unavailable");
  expect(await page.evaluate(()=>window.__players[0].state)).toBe(2);
});

test("rapid skips discard old voice callbacks; video loops the current segment", async ({ page }) => {
  await play(page);
  await page.evaluate(()=>{window.__holdSpeech=true});
  for (let index=0;index<4;index++) {
    await page.locator('button[onclick="nextExercise()"]').click();
    await page.locator('button[onclick="prevExercise()"]').click();
  }
  await page.locator('button[onclick="nextExercise()"]').click();
  await page.evaluate(()=>window.__utterances.slice(0,-1).forEach(utterance=>utterance.onend?.()));
  await page.clock.runFor(500);
  await expect(page.locator("#playerExerciseName")).toHaveText("Hip Rotation");
  await expect(page.locator("#repCounter")).toHaveText("0");
  await page.evaluate(()=>{window.__players[0].time=74}); await page.clock.runFor(150);
  expect(await page.evaluate(()=>window.__players[0].time)).toBe(51);
  await page.locator('button[onclick="quitWorkout()"]').click();
  await page.evaluate(()=>window.__utterances.forEach(utterance=>utterance.onend?.()));
  await page.clock.runFor(15000);
  await expect(page.locator("#existingBatchScreen.active")).toBeVisible();
});

test("workout controls remain usable when rotating phones and desktop displays", async ({ page }) => {
  await play(page); await page.locator("#pauseBtn").click();
  for (const viewport of [{width:390,height:844},{width:360,height:640},{width:844,height:390},{width:1440,height:900}]) {
    await page.setViewportSize(viewport); await page.clock.runFor(350);
    await expect(page.locator("#pauseBtn")).toBeInViewport();
    await expect(page.locator('button[onclick="quitWorkout()"]')).toBeInViewport();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:`artifacts/workout-${viewport.width}.png`});
  }
});

test("autoplay blocking and backgrounding pause safely until the coach resumes", async ({ page }) => {
  await play(page);
  await page.evaluate(()=>window.__players[0].options.events.onAutoplayBlocked());
  await expect(page.locator("#pauseBtn")).toHaveText("Play");
  await expect(page.locator("#playerVideoStatus")).toContainText("Playback was blocked");
  await page.clock.runFor(15000);
  await expect(page.locator("#repCounter")).toHaveText("1");
  await page.locator("#pauseBtn").click(); await page.clock.runFor(600);
  await expect(page.locator("#repCounter")).toHaveText("2");
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
  await expect(page.locator("#pauseBtn")).toHaveText("Play");
  await page.clock.runFor(5000);
  await expect(page.locator("#repCounter")).toHaveText("2");
});

test("Zenith member view exposes batches and playback without programming controls", async ({ page }) => {
  let writes = 0;
  page.on("request", request => { if (request.url().includes("/api/batches") && request.method() !== "GET") writes++; });
  await page.goto("/?view=member"); await page.clock.runFor(350);
  await expect(page.getByRole("heading", { name: "Functional batches", exact: true })).toBeVisible();
  await expect(page.locator(".top-actions")).toBeHidden();
  await expect(page.locator(".bottom-nav")).toBeHidden();
  await page.getByRole("button", { name: "Test class", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#existingBatchList .exercise-item")).toHaveCount(3);
  await expect(page.locator("#existingBatchScreen > .bottom-actions")).toBeHidden();
  await expect(page.locator("#existingBatchMusicSelect")).toBeHidden();
  await expect(page.getByRole("button", { name: "Edit", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Remove", exact: true })).toHaveCount(0);
  await page.evaluate(async () => {
    startCreateBatch(); openAddVariationScreen(); openVideoLibrary(); openPopup('Shoulder Tap');
    moveVariation(0, 1); removeVariation(0); saveCustomVariation(); deleteCustomVariation(); addToBatch();
    await saveBatch(); await saveExistingBatch(); await deleteExistingBatch(); await duplicateBatch();
  });
  expect(writes).toBe(0);
  await expect(page.locator("#existingBatchScreen.active")).toBeVisible();
  await page.getByRole("button", { name: "Play Hip Rotation at position 2", exact: true }).click();
  await page.clock.runFor(50);
  await expect(page.locator("#playerExerciseName")).toHaveText("Hip Rotation");
  expect(await page.evaluate(()=>window.__spoken)).toContain("Hip Rotation. 2 reps.");
  await page.locator("#pauseBtn").click();
  await page.locator('button[onclick="nextExercise()"]').click();
  await expect(page.locator("#playerExerciseName")).toHaveText("Plank Hold");
  await page.keyboard.press("Escape");
  await expect(page.locator("#existingBatchScreen.active")).toBeVisible();
  await page.getByRole("button", {name:"Back to batches",exact:true}).click();
  await expect(page.locator("#homeScreen.active")).toBeVisible();
});

test("embedded member playback reports its state and accepts parent close messages", async ({ page }) => {
  await page.route("**/member-host", route => route.fulfill({ contentType:"text/html", body: `<script>window.messages=[];addEventListener('message',e=>messages.push(e.data));</script><iframe title="Member" style="width:100%;height:90vh" src="/?view=member"></iframe>` }));
  await page.goto("/member-host"); await page.clock.runFor(350);
  const child=page.frameLocator('iframe[title="Member"]');
  await child.getByRole("button", {name:"Test class",exact:true}).click();
  await child.getByRole("button", {name:"Play batch with sound",exact:true}).click();
  await page.clock.runFor(50);
  await expect.poll(()=>page.evaluate(()=>window.messages.some(message=>message.type==='zenith-functional-ready'))).toBe(true);
  await expect.poll(()=>page.evaluate(()=>window.messages.some(message=>message.type==='zenith-functional-playback' && message.playing===true))).toBe(true);
  await page.evaluate(()=>document.querySelector('iframe').contentWindow.postMessage({type:'zenith-functional-close'},location.origin));
  await expect(child.locator("#existingBatchScreen.active")).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.messages.at(-1)?.playing)).toBe(false);
});

test("iPhone variation announcements use 1.2x speed while rep counting retains its pace", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1' }));
  await play(page);
  expect(await page.evaluate(() => window.__utterances[0].rate)).toBeCloseTo(1.2, 5);
  await page.clock.runFor(550);
  expect(await page.evaluate(() => window.__utterances.at(-1).rate)).toBeCloseTo(1.2, 5);
});

test("Android WebView announces and counts using recorded audio with no speech API", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 Chrome/131 Mobile Safari/537.36' });
    Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
  });
  await play(page); await page.clock.runFor(650);
  await expect(page.locator('#repCounter')).toHaveText('2');
  const clips = await page.evaluate(() => window.__audioClips.map(url => new URL(url).pathname));
  expect(clips).toContain('/assets/voice/name-shoulder-tap.mp3');
  expect(clips).not.toContain('/assets/voice/get-ready.mp3');
  expect(clips).not.toContain('/assets/voice/go.mp3');
  expect(clips).toContain('/assets/voice/number-1.mp3');
  await page.locator('#pauseBtn').click();
  const stopped = await page.evaluate(() => window.__audioClips.length);
  await page.clock.runFor(5000);
  expect(await page.evaluate(() => window.__audioClips.length)).toBe(stopped);
  await expect(page.locator('#repCounter')).toHaveText('2');
  await page.locator('button[onclick="nextExercise()"]').click();
  await page.clock.runFor(200);
  expect(await page.evaluate(() => window.__audioClips.some(url => url.includes('name-hip-rotation.mp3')))).toBe(true);
  await page.locator('button[onclick="quitWorkout()"]').click();
  const ended = await page.evaluate(() => window.__audioClips.length);
  await page.clock.runFor(15000);
  expect(await page.evaluate(() => window.__audioClips.length)).toBe(ended);
});

test("a broken speech service falls back to recorded announcements without stalling", async ({ page }) => {
  await open(page);
  await page.evaluate(() => { speechSynthesis.speak = utterance => setTimeout(() => utterance.onerror?.(), 10); });
  await page.locator('#batchList .card').click();
  await page.locator('#existingBatchScreen button[onclick="startWorkout()"]').click();
  await page.clock.runFor(750);
  await expect(page.locator('#repCounter')).toHaveText('2');
  expect(await page.evaluate(() => window.__audioClips.some(url => url.includes('name-shoulder-tap.mp3')))).toBe(true);
});

test("intentional speech cancellation cannot replay announcements after the timeout", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    window.__holdSpeech = true;
    speechSynthesis.cancel = () => window.__utterances.forEach(utterance => utterance.onerror?.());
  });
  await page.locator('#batchList .card').click();
  await page.locator('#existingBatchScreen button[onclick="startWorkout()"]').click();
  await page.clock.runFor(2600);
  await expect(page.locator('#repCounter')).toHaveText('1');
  expect(await page.evaluate(() => window.__audioClips.filter(url => !url.includes('silence.mp3')))).toEqual([]);
});

test("count one starts immediately after the announcement and every rep keeps its full duration", async ({ page }) => {
  await open(page); await page.evaluate(() => { window.__holdSpeech = true; });
  await page.locator('#batchList .card').click();
  await page.locator('#existingBatchScreen button[onclick="startWorkout()"]').click();
  await expect(page.locator('#repCounter')).toHaveText('0');
  await page.evaluate(() => window.__utterances[0].onend());
  await expect(page.locator('#repCounter')).toHaveText('1');
  expect(await page.evaluate(() => window.__spoken)).toEqual(['Shoulder Tap. 2 reps.', '1']);
  await page.clock.runFor(450);
  await expect(page.locator('#repCounter')).toHaveText('1');
  await page.clock.runFor(50);
  await expect(page.locator('#repCounter')).toHaveText('2');
  await page.clock.runFor(450);
  await expect(page.locator('#playerExerciseName')).toHaveText('Shoulder Tap');
  await page.clock.runFor(200);
  await expect(page.locator('#playerExerciseName')).toHaveText('Hip Rotation');
});

test("Android waits for the actual announcement end without adding a countdown", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 Android 14 wv' });
    window.__holdRecordedAudio = true;
  });
  await play(page);
  await page.clock.runFor(3000);
  await expect(page.locator('#repCounter')).toHaveText('0');
  await page.evaluate(() => { for (let part = 0; part < 3; part++) window.__recordedAudio.onended(); });
  await expect(page.locator('#repCounter')).toHaveText('1');
  expect(await page.evaluate(() => window.__audioClips.some(url => /get-ready|\/go\.mp3/.test(url)))).toBe(false);
});
