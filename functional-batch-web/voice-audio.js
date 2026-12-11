// Recorded speech also works in Android WebView, where Web Speech is unavailable.
(function () {
  const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  window.createRecordedVoice = function ({ names, aliases = {}, onBlocked = () => {}, onError = () => {} }) {
    const known = new Map(names.map(name => [name.toLowerCase(), `name-${slug(name)}`]));
    const audio = new Audio();
    audio.preload = "auto";
    let epoch = 0, active = null, queue = [], timeout = null;
    const url = id => `/assets/voice/${id}.mp3`;
    function numberClips(number) {
      if (!Number.isInteger(number) || number < 1 || number > 1000) return [];
      if (number <= 100 || number === 1000) return [`number-${number}`];
      const hundreds = Math.floor(number / 100) * 100;
      return [`number-${hundreds}`, ...(number % 100 ? [`number-${number % 100}`] : [])];
    }
    function clips(text) {
      if (/^\d+$/.test(text)) return numberClips(Number(text));
      const intro = /^(.*)\. (\d+) reps\.$/.exec(text);
      if (intro) {
        const name = aliases[intro[1]] || intro[1];
        return [known.get(name.toLowerCase()) || "next-variation", ...numberClips(Number(intro[2])), "reps"];
      }
      return [{ "Get ready": "get-ready", "Go": "go" }[text] || "next-variation"];
    }
    function cancel() {
      epoch++;
      clearTimeout(timeout); timeout = null;
      queue = []; active = null;
      audio.onended = audio.onerror = null;
      audio.pause();
    }
    function pump() {
      if (active || !queue.length) return;
      const job = queue.shift(); active = job;
      const token = epoch;
      function next() {
        if (token !== epoch || active !== job) return;
        clearTimeout(timeout);
        const clip = job.clips.shift();
        if (!clip) {
          active = null; audio.onended = audio.onerror = null;
          job.onend?.(); pump(); return;
        }
        let finished = false;
        const finish = failed => {
          if (finished || token !== epoch || active !== job) return;
          finished = true; clearTimeout(timeout);
          if (failed) { audio.pause(); onError(); }
          next();
        };
        audio.onended = () => finish(false);
        audio.onerror = () => finish(true);
        audio.src = url(clip);
        audio.playbackRate = job.rate;
        audio.volume = 1;
        timeout = setTimeout(() => finish(true), 6000);
        try {
          audio.play()?.catch(error => {
            if (token !== epoch || active !== job) return;
            if (error.name === "NotAllowedError") { cancel(); onBlocked(); }
            else finish(true);
          });
        } catch (_) { finish(true); }
      }
      next();
    }
    return {
      get busy() { return !!active || queue.length > 0; },
      prepare() {
        if (active) return;
        audio.src = url("silence");
        try { audio.play()?.catch(() => {}); } catch (_) { /* Real clips report playback failures. */ }
      },
      preload(exercises) {
        const ids = new Set(["reps", "number-1"]);
        for (const exercise of exercises) {
          for (const id of clips(`${exercise.name}. ${exercise.reps} reps.`)) ids.add(id);
          for (let rep = 1; rep <= Math.min(100, exercise.reps); rep++) for (const id of numberClips(rep)) ids.add(id);
        }
        for (const id of ids) fetch(url(id), { cache: "force-cache", priority: "low" }).then(response => response.arrayBuffer()).catch(() => {});
      },
      speak(text, onend, rate = 1) { queue.push({ clips: clips(String(text)), onend, rate: Math.max(.75, Math.min(1.5, rate)) }); pump(); },
      cancel,
    };
  };
})();
