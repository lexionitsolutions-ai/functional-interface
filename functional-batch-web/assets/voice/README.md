# Recorded workout voice

These 146 MP3 clips provide voice playback without the browser SpeechSynthesis API, which Android WebView does not implement. The recordings cover the 32 built-in variation names, prompts, and number components for counts 1–1000. Previous variation aliases resolve to the same built-in names. An unrecognized custom name uses “Next variation”; its rep target is still announced and the name remains visible on screen.

Recordings were synthesized locally with Microsoft Zira Desktop at normal rate, then trimmed and encoded as 22.05 kHz mono MP3 at 32 kbit/s. No external speech service, API key, or native app update is required. Total audio size is approximately 540 KB.

To regenerate on Windows, install Python `imageio-ffmpeg` and run `scripts/generate-voice.ps1`. `phrases.json` is the recording text manifest. Keep generated audio in Git so deployment does not depend on Windows TTS. All clips must decode and the voice regression tests must pass before publishing.
