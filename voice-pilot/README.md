# DR GPT™ 2.0: narration pilot (staging only)

Project: https://linear.app/what-is-linear-drgpt/project/dr-gpttm-20-voice-video-and-website-e52ba56b1e81

This pilot adds new bilingual, user-initiated scene voiceovers, not a new audiobook. The existing 42-chapter book plus preface has a public player already, and the local asset inventory includes 43 book MP3s plus three hologram blog narration variants. Preserve those assets.

## Status
- 16 original draft scripts (7 real hologram scenes plus connect card, English and Spanish); educational narration only. Review wording and pronunciation before generation.
- Server/local generation is opt-in, cached with a deterministic content hash, and budget limited by characters. One dry run requires 4,828 input characters before model-specific billing; no generation occurred.
- The ES5 narration component is standalone and not wired into live Hologram. It shows text and disabled audio until valid MP3 URLs exist. No browser API key, microphone or camera access, autoplay, or dynamic TTS. Does not replace existing Three.js controls.

## Run locally
`python3 generate.py` (dry run, no key required).

When verified and approved, obtain a scoped ElevenLabs key in the macOS Keychain item `elevenlabs` or a server-only `ELEVENLABS_API_KEY` variable. Confirm the personal voice ID via the ElevenLabs dashboard; do not share the secret via chat. Use `python3 generate.py --voice-id YOUR_VOICE_ID --generate --max-characters 6000`. Never commit audio or a secret unless publication is separately approved. Validate actual plan costs. The program stops on failure and never automatically retries a billable call.

Upload generated MP3s to approved static media storage, not a public generation endpoint. After playback and pronunciation QA, serve the manifest and each file with the appropriate content type; update the preview component configuration to reference that storage. Only integrate the script into a preview after confirming app shell layout. Mount with `DRGPTNarration.mount({host: document.getElementById('narrationHost'), sceneSelect: document.getElementById('mSel'), records: verifiedManifest, audioBase: 'https://YOUR-APPROVED-MEDIA-HOST/path/'})`. The host must be inside the actual page shell and visually tested for mobile. Invoke refresh when the original app switches scenes programmatically (e.g. stage loop). Real user-initiated playback only. This intentionally does not modify the deployed page.

## Validation
`python3 -m unittest discover -s tests -v`
`node --check hologram-narration.js`

Review source translations, correct pronunciation, verify audio file type and actual playback; test EN/ES selection, error fallback, mobile portrait/landscape, keyboard accessibility, camera privacy, stage-loop interruption and original scene controls. Request owner approval before publishing Webflow or merging an integration release. No patient information or medical advice.
