---
name: shortform-vlog-edit
description: End-to-end 9:16 vertical vlog and TikTok/Reels/Shorts editing workflow in DaVinci Resolve with expressive voiceover, CapCut-style word-pill captions, and live audio reactions. Use when turning raw camera footage into a voiced vertical short, adding word-by-word highlighted subtitles, fixing Resolve timeline/overlay drift, or rewriting vlog narration. For sensing raw video only, use mediasift; for landing-page/hook psychology, use attention-architecture; for pure coded motion graphics, use motion-graphics.
---

# Shortform Vlog Edit

Turn long raw footage into tight 9:16 vertical stories driven by visual proof, conversational voiceover, real reaction audio, and readable CapCut-style word highlights.

## Editorial & Visual Taste

- **Open on visual proof, not travel filler:** Start on the zoomed, clearest frame of the subject or sign (`1.2x–1.35x` zoom + pan so text stays legible). Add a tilted oval or clean highlight synced to the exact phrase (`0.5s` fade-in after cut so the viewer registers the frame first).
- **Skip baked top hook banners by default:** Omit static top hook headlines unless requested; creators add native TikTok/Reels cover titles on upload.
- **Keep one or two live-audio reaction cuts (`2–4s`):** Splice authentic on-camera dialogue at the emotional turn instead of smoothing everything into studio VO. Duck the ambient bed to zero during live cuts and give their captions a distinct warm accent (`#F59E0B` gold pill) so viewers hear and see the shift.
- **Use a speech-free ambient bed:** Sample a chatter-free stretch of the source clip, bandpass (`120–3800 Hz`), mix at `-22 dB`, and mute during live cuts. Silent gaps between VO lines feel artificial; background voices from the bed clash with narration.
- **Cut to literal visual referents (`2–3.5s` per beat):** Whenever the script names a place, gate, sign, or object, cut directly to that shot instead of generic B-roll. Match street-level signs with the claim (`"biển ghi thẳng..."`).
- **Write for the ear, without spam:** Avoid unverified absolutes (`"cấm hết"` -> `"cấm như này"` when only one strip was checked), remove robotic CTAs (`"comment cho mình biết..."`), and end on one honest open question.
- **Preview subtitle direction before full render:** When caption taste is unset, render a `2×2` cropped comparison sheet on a real frame (`1. Green Pill`, `2. Coral-Red Pill`, `3. Mint-Green Text`, `4. Dim-to-White Minimal`) so the creator chooses by seeing before a full export.
- **CapCut word-pill defaults:** Bold sans-serif verified for full target-language diacritics (`Helvetica Neue Bold` on macOS), frameless text (`2px` dark outline + soft blur shadow, never opaque pill boxes around whole blocks), locked baseline (`anchor="ms"`), active-word rounded pill (`#FF3B5C` Coral-Red for narration, `#F59E0B` gold for live audio), safe center-lower placement (`cx≈505, cy≈1350` on `1080×1920` clear of right-side UI icons), and multi-word compound protection so named places or 2–3 word phrases stay unbroken across lines and cues.

## Workflow

1. **Sense & map footage:** Run `mediasift` on raw footage to build a timestamped timeline card. Inspect candidate beat ranges with low-res proxy video (`read_file`) to confirm exact visual frames and clean speech-free stretches for the ambient bed.
2. **Lock script, beat map, and subtitle style:** Trim narration to `~60–80s` spoken beats, mark the `1–2` live-audio insert points, and confirm caption style (`2×2` preview grid on a real frame if unchosen).
3. **Generate voiceover & word timings:**
   - *Primary (expressive, exact timestamps):* ElevenLabs `eleven_v3` (`/with-timestamps`, `language_code` set) with inline tags (`[sighs]`, `[surprised]`, `[thoughtful]`, `[softly]`). Note: ElevenLabs pay-as-you-go tiers reject Instant Voice Cloning (`can_use_instant_voice_cloning: false`); check `GET /v1/user/subscription` before attempting `/v1/voices/add`.
   - *Cloned local fallback:* `VieNeu-TTS v3turbo` (`ONNX`/`CUDA`) for Vietnamese voice cloning, aligned afterward at full-sentence level with `faster-whisper` (`ffmpeg` `16 kHz` float32 PCM pipe to avoid PyAV errors).
   - *Master mix:* Peak-clean and `loudnorm=I=-16:TP=-1.5` both narration and live reaction cuts, splice reaction at the exact anchor timestamp, and mix the `-22 dB` ducked speech-free ambient bed into a single `48 kHz` stereo `.wav`. Export synchronized `.srt` alongside.
4. **Render overlay & export in DaVinci Resolve:** Follow [resolve-and-captions.md](references/resolve-and-captions.md) to render an exact-frame-count ProRes 4444 alpha overlay (`yuva444p10le`), assemble Track 1 video beats (`mediaType: 1`, D-Log LUT), Track 2 overlay (`Alpha Mode: Straight`), and Track 1 audio (`mediaType: 2`), then export `1080×1920` `H.264/AAC` MP4.
5. **Verify before opening:** Confirm `1080×1920`, fps, duration, and stream layout with `ffprobe`, inspect `1080×1920` stills on changed/climax words plus a `480p` full A/V proxy for sync and diacritics, fix any drift, then open the final MP4 for the creator.
