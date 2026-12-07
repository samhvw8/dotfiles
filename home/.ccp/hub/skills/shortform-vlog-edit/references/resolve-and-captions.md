# Resolve & CapCut Overlay Patterns

Implementation patterns that prevent timeline drift, alpha clipping, double-LUT washes, and jittery subtitles.

## Contents
- [DaVinci Resolve Scripting Rules](#davinci-resolve-scripting-rules)
- [CapCut Word-Pill Overlay Layout](#capcut-word-pill-layout)
- [Audio Mix & Word Alignment](#audio-mix--word-alignment)

---

## DaVinci Resolve Scripting Rules

When automating DaVinci Resolve via `davinci_resolve` MCP (`run_script` / `run_script_unsafe`):

- **`AppendToTimeline` `endFrame` is exclusive:** `{"startFrame": sf, "endFrame": sf + dur}` produces exact duration `dur`. Subtracting `1` (`sf + dur - 1`) drops 1 frame per clip and accumulates A/V drift across beats. Assert `item.GetDuration() == dur` after appending.
- **Avoid still PNGs on timeline:** `AppendToTimeline` ignores `endFrame` on single-frame PNGs and defaults to 5s (`125` frames at `25 fps`). Pre-render overlays as exact-frame-count **ProRes 4444 `.mov`** (`-c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le`) and set `ov_clip.SetClipProperty("Alpha Mode", "Straight")`.
- **Avoid `CreateFusionClip` + `AddFusionComp` for overlays:** In scripted renders it frequently outputs invisible graphics and double-applies the D-Log LUT. Keep Track 1 as raw/log clips with a single Color node (`ng.SetLUT(1, "MCP/...")`) and Track 2 as the baked ProRes 4444 alpha overlay.
- **Separate tracks cleanly with `mediaType`:** Pass `"mediaType": 1` (video-only) on Track 1 clips so camera mic audio never leaks in, `"mediaType": 1` on Track 2 for the overlay, and `"mediaType": 2` (audio-only) on Audio Track 1 for the mastered `.wav`.
- **Match timeline & render settings:** `timelineInputResMismatchBehavior = "scaleToCrop"`, `timelineOutputResMismatchBehavior = "scaleToFit"`, `FormatWidth = 1080`, `FormatHeight = 1920`, `PixelAspectRatio = "square"`. Wait until `not project.IsRenderingInProgress()` and check `GetRenderJobStatus(job_id)` is `Complete`.

---

## CapCut Word-Pill Overlay Layout

1. **Protect multi-word compounds before splitting or wrapping:** Replace spaces inside named entities and 2–3 word phrases (or group contiguous word indices) before choosing line breaks so phrases like `Hồ Tây` or `chùa Vạn Niên` never split across two caption screens or lines.
2. **Verify Vietnamese/accented font glyphs:** Prefer `/System/Library/Fonts/HelveticaNeue.ttc` (`index=1`, `Bold`) over `Arial Bold` (clean stems and sharp diacritics under thin strokes). Test tall glyphs (`PhóngĐộ`) early.
3. **Lock baseline and horizontal slots (`anchor="ms"`):**
   - Measure baseline once via `ascent, descent = font.getmetrics()`, `STD_LINE_H = ascent + descent`, `BASELINE_OFFSET = (ascent - descent) / 2.0`.
   - Precompute each word's fixed horizontal center `cx_w` at the base font size (`46px`, `WORD_GAP = 18`). Do **not** vary font size on active words when using pills, or neighboring words wiggle.
   - Draw in 3 passes: blurred shadow layer (`GaussianBlur(4)`) -> rounded pill (`radius=14`, horizontal pad `13px`, `#FF3B5C` for narration / `#F59E0B` for live reaction) -> foreground text (`stroke_width=2` inactive, `0` on active pill word).
4. **Zero-overlap frame clamp:** Clamp sequential captions so `sf = max(sf, prev_ef + 1)` and resolve active word per frame `lf` (`t = lf / fps`) as the latest word with `t >= w["start"] - 0.02`. Cache rendered `(caption_idx, active_idx)` RGBA frames in memory for fast encoding (`~250` unique states across `1800` frames).

---

## Audio Mix & Word Alignment

- **Normalize speech uniformly:** Pass narration (`vo_a`, `vo_b`) and spliced reaction (`react_clean.wav`) through `highpass=f=80,loudnorm=I=-16:TP=-1.5` (`48 kHz`, `24-bit` stereo) with `80ms` fades at splice joins.
- **Speech-free ambient bed:** Audition or probe a quiet non-talking window from the raw video, loop cleanly to `target_dur`, filter `highpass=f=120,lowpass=f=3800,volume=-22dB`, mute during `[react_start - 0.05, react_end + 0.05]`, and mix via `amix=inputs=2:duration=first:normalize=0`.
- **Word alignment (`faster-whisper` fallback):** Decode the mono voice track directly via `ffmpeg -f f32le -ac 1 -ar 16000 pipe:1` into a `numpy.float32` array passed to `model.transcribe(...)` (bypasses PyAV `metadata_errors` incompatibility). Align against full sentences (`seg_times`) using `difflib.SequenceMatcher` before mapping split captions so boundary words are never crushed.
