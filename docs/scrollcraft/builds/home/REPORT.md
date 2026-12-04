# REPORT: GARTS Africa homepage (Field atlas)

**Grammar: Field atlas.** A bound atlas of plates on hard-cut grounds (paper, sunken paper, midnight, forest). Each plate uses the same label style, and on desktop a plate legend in the left margin lists the plate titles, marks the current one and jumps to any of them. Why the other eight lost:
- Filmic one-shot and continuous world hide the structure an institutional buyer needs to scan.
- Live surface would mean faking product screens.
- Typographic poster discards the fieldwork photography.
- Gallery fits only the work section.
- Split stage has no two-sided argument.
- Rhythmic cutlist is the wrong energy.
- Chaptered editorial forbids media above the fold.


**Signature move: the survey lens.** A live VARI vegetation index, (G - R) / (G + R - B), computed in the browser from the cover photograph's pixels and shown inside a lens.

- Index is computed once per pixel, clamped to [-1, 1], and stepped into nine colour bands from data blue through sand and amber to forest green.
- Mouse: the lens follows the pointer. Touch: drag it, or tap to place it.
- Keyboard: the figure is focusable, with instructions linked by `aria-describedby`. Arrow keys move the lens, Shift moves it further, Home resets it.
- A throttled live region announces the position and VARI value.
- Reduced motion: a static split, photograph left and index right. Without JavaScript: the plain photo.

**Score**

| Plate | Device | Feeling |
|---|---|---|
| Cover | parallax planes + lens | curiosity |
| Footprint | count + reveal | trust |
| Capabilities | in + stagger | clarity, deliberately quiet |
| Solutions (peak) | pan, span 4.2 | surprise |
| Sectors | reveal | recognition |
| Selected work | parallax in the media frame | conviction |
| Approach | pin 1.9 + line drawn from `--sc-p` | calm confidence |
| Insights and people | in | warmth |
| Close | static legend on forest | resolve |

Six device families, none used twice in a row, no video scrubbing.

**Feel check: intended against felt, and what changed**
- Cover: curiosity, as intended. The headline was three lines on desktop and read like a poster; it is now two lines.
- Footprint: felt like orientation first, then trust once the counts settle. Kept.
- Capabilities: clarity, but slightly long. Kept quiet on purpose.
- Solutions: the peak reads as the peak, with the biggest visual change and the most scroll room.
- Sectors: recognition, but it sits close to the capabilities index. Kept; the peak and the ground change separate them.
- Approach: calm, but its split header echoed the sectors plate. Restacked.
- Selected work, insights and the close matched the intended feeling.
- There is quiet before the peak, and the end holds with content on screen.

**Verification**

Results:
- **Errors and overflow:** no console errors, failed requests or broken images. No horizontal overflow at 1440, 390 or 360px. Reduced motion only produced dev warnings advising `loading="eager"` on the largest image.
- **Lens:** the readout changed from +0.14 at rest to +0.04 and +0.36 after synthetic mouse moves. About 11% of pixels in the lens screenshots changed. The keyboard moves produced a live-region message, and the reduced-motion split rendered.
- **Rail:** it has 2.4k to 3.3k px of sideways travel at widths from 1024 to 1920, so the pan never stalls.
- Reviewer pass: all 95 tab stops show a focus outline and scroll into view (including the pinned rail); one h1; no overflow at 1440, 390 or 360px with or without reduced motion; no console errors or broken images.

**Not verified**

- A real phone, including dragging the lens by touch.
- Screen reader speech.
- `next build`, which I did not run, as instructed.
- The approach stage descriptions are my own method lines. The strategy document's wording for those stages is not on disk; replace them if the strategy says something different.
- The desktop page is about 17.6 screen-heights long.
