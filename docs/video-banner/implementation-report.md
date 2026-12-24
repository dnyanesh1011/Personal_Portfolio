# Video Banner Implementation Report

## Status

**Implemented and verified.** Public redistribution and derivative-work rights were confirmed by the user. The original master was read only and remains unchanged.

**Superseded optimization:** the 1280 x 538, 30 fps assets and 188,587-byte poster documented in the final reliability report replace the first 1920-pixel encoding. The media table above reflects the final assets. See [docs/final-performance-reliability/implementation-report.md](../final-performance-reliability/implementation-report.md) for the final comparison and Lighthouse results.

## Source and framing

FFprobe reports the source as H.264 High, 3840 × 2160, 60 fps, progressive, yuv420p, BT.709, 1:1 sample aspect ratio, and 80 seconds. It contains no audio stream. The source is 112,155,428 bytes (112.16 MB; container bitrate 11,215,542 bit/s).

The timeline contact sheet samples 16 frames at five-second intervals from 00:00 through 01:15. The selected poster frame is at **00:45**, a balanced, warm desert landscape with a single astronaut. A candidate comparison of five vertical offsets was reviewed; the final source crop is `crop=3840:1612:0:274`, with x=0 and y=274. Its 2.382:1 ratio matches the existing banner artwork. The crop avoids bars and keeps the central subject in frame.

The final poster is a 1920 × 806 JPEG (329,355 bytes; quality 2). Both videos use the same crop and are downscaled to 1920 × 806 at 30 fps. In the existing banner box, CSS keeps `object-fit: cover`, centers horizontally, and uses `object-position: 50% 70%` so the astronaut remains visible in the wide desktop crop. The existing 208 px desktop and 128 px small-screen heights and 3 px border radius are unchanged.

Visual evidence:

- `evidence/timeline-contact-sheet.jpg` — samples across the complete source timeline.
- `evidence/crop-candidates.jpg` — five crop offsets compared at the selected scene.
- `evidence/source-crop-review.jpg` — pre-existing crop review.

## Encoding and media verification

The master was not overwritten. The output sizes are:

| Asset | Codec / dimensions / frame rate | Duration | Size |
|---|---|---:|---:|
| Original master | H.264, 3840 × 2160, 60 fps | 80 s | 112,155,428 bytes |
| `public/interstellar-banner.webm` | VP9, 1280 × 538, 30 fps, yuv420p | 80 s | 12,564,914 bytes |
| `public/interstellar-banner.mp4` | H.264 High, 1280 × 538, 30 fps, yuv420p | 80 s | 13,186,524 bytes |
| `public/interstellar-banner-poster.jpg` | JPEG, 1280 × 538 | Still | 188,587 bytes |

Both video outputs were probed with FFprobe and decoded end-to-end with FFmpeg; both contain only a video stream and retain the expected duration and frame rate. The poster probes at 1920 × 806. MP4 fast-start was verified: its `moov` atom precedes `mdat` (offsets 36 and 29,330).

Encoding settings:

```powershell
# Poster
ffmpeg -ss 45 -i "C:\Users\dnyan\Downloads\interstellar_master.mp4" -frames:v 1 `
  -vf "crop=3840:1612:0:274,scale=1920:806:flags=lanczos,setsar=1" `
  -q:v 2 -map_metadata -1 "public\interstellar-banner-poster.jpg"

# H.264 / MP4
ffmpeg -i "C:\Users\dnyan\Downloads\interstellar_master.mp4" `
  -vf "crop=3840:1612:0:274,fps=30,scale=1920:806:flags=lanczos,setsar=1" `
  -an -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p `
  -profile:v high -level:v 4.1 -g 60 -keyint_min 60 -sc_threshold 0 `
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 `
  -movflags +faststart -map_metadata -1 "public\interstellar-banner.mp4"

# VP9 / WebM
ffmpeg -i "C:\Users\dnyan\Downloads\interstellar_master.mp4" `
  -vf "crop=3840:1612:0:274,fps=30,scale=1920:806:flags=lanczos,setsar=1" `
  -an -c:v libvpx-vp9 -deadline good -cpu-used 4 -row-mt 1 `
  -tile-columns 2 -threads 8 -crf 32 -b:v 0 -pix_fmt yuv420p -g 60 `
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 `
  -map_metadata -1 "public\interstellar-banner.webm"
```

Six-second samples of the selected scene compared H.264 CRF 22 (1,770,988 bytes) with CRF 24 (1,382,555 bytes), and VP9 CRF 30 (1,363,611 bytes) with CRF 32 (1,173,984 bytes). CRF 24 and CRF 32 were retained as quality/size compromises; the full-size outputs were then decoded end-to-end and exercised in-browser.

## Implementation and accessibility

`src/components/Banner.tsx` renders a high-priority static poster first. After hydration, it checks `prefers-reduced-motion`; only when motion is allowed does it add an autoplaying, muted, looping, inline video, with WebM before the MP4 fallback and `preload="none"`. The server and initial client render both contain the poster only, avoiding hydration mismatch. The video failure test left the poster image loaded and visible after media failure. No banner dimensions or profile layout were changed.

## Browser and responsive verification

The local Playwright browser verified the production bundle's MP4 playback and the development page's full interaction cases. This browser reports no VP9 `canPlayType` support, so the ordered WebM source was tried first and the H.264 MP4 fallback played successfully.

| CSS viewport width | Banner size |
|---:|---:|
| 360 | 315 × 128 px |
| 375 | 330 × 128 px |
| 390 | 345 × 128 px |
| 414 | 368 × 128 px |
| 768 | 739 × 208 px |
| 1024 | 783 × 208 px |
| 1440 | 783 × 208 px |

At every width the banner retained its existing height, 3 px radius, cover crop, and 70% vertical position. The poster loaded at its expected dimensions. Playback was active, muted, and inline at mobile widths; the current time advanced. Autoplay and loop attributes were true, and seeking near the 80-second end wrapped playback back to approximately 0.93 seconds.

With reduced motion emulated, the poster remained loaded, the video element was absent, and no WebM or MP4 resource was requested. For failure handling, a missing MP4 test source returned 404 and raised media error code 4; the static 1920 × 806 poster remained loaded and visible. Light/dark theme toggling worked without changing the banner layout.

Regression smoke checks also verified the global Antigravity background and canvas, primary navigation to Projects and Experience, visible profile and working portrait toggle, and the Contact route. The contact form and Fold Send control rendered; submitting the empty form was blocked by its three required fields. The visitor component safely displayed “Visitor count unavailable” without exposing an identifier; its live service response could not be confirmed in this local browser environment. Haptics remained gated because this desktop browser reported zero touch points and no coarse pointer; device vibration could not be physically tested here.

Browser details are recorded in `evidence/browser-verification.json`.

## Build, lint, and Lighthouse

- `pnpm exec tsc --noEmit` — passed.
- `pnpm exec eslint src/components/Banner.tsx` — passed.
- `pnpm lint` — passed with no ESLint warnings or errors.
- `pnpm build` — passed, compiling and generating all 24 pages/routes. Next emitted the existing `metadataBase` warning; it is unrelated to this change.
- `git diff --check` — passed (Git emitted existing line-ending notices for other modified files).
- Lighthouse — not run; neither a global Lighthouse command nor a local package installation was available.

## Cleanup and remaining limitations

The source-crop contact sheets are retained as small, useful evidence; temporary frame extracts and sample encodes were removed. The prior `banner.gif` and `banner-still.jpg` are no longer referenced by application source. The GIF is retained because historical Lighthouse and responsive-regression evidence still references it; the old poster is left unchanged to preserve existing uncommitted work and historical evidence.

The 80-second source is a montage with hard cuts and different opening/ending scenes. The HTML video loops correctly, but the original material does not permit a fully seamless loop without altering scene order or adding transitions. Haptics require a touch-capable Android device for hardware-level verification, and the live visitor service was unavailable in the local test environment.

## Changed files

- `src/components/Banner.tsx`
- `src/app/portfolio.css`
- `public/interstellar-banner-poster.jpg`
- `public/interstellar-banner.webm`
- `public/interstellar-banner.mp4`
- `docs/video-banner/implementation-report.md`
- `docs/video-banner/evidence/browser-verification.json`
- `docs/video-banner/evidence/crop-candidates.jpg`
- `docs/video-banner/evidence/timeline-contact-sheet.jpg`
