# Project notes for Shape: Nibfin intro video

- This repository is a video made as code with Remotion. The Proposal's sections 1 to 5 are the spec of the introduction: the storyboard (section 2), pacing rules (R2.11 to R2.17), visual rules (section 3, R4.12 to R4.14) and sound (section 5).
- Each storyboard scene lives in its own file and composition; plan a scene Issue's change inside that scene's files, `src/storyboard.ts` only when the Issue owns narration or timing.
- The menu case Short is a separate vertical film in each language (`MenuShort` and `MenuZhTWShort`). Section 7 of the Proposal is its spec. Its eight parts each have a file in `src/menu-short/`, and its narration, texts and part lengths are in `menuShort` in `src/storyboard.ts`. Its stills are `out/stills/MenuShort-*.png` and `out/stills/MenuZhTWShort-*.png`.
- The upgrade horror Short is another vertical film in each language (`UpgradeShort` and `UpgradeZhTWShort`), a comedy with sound effects only. Section 8 of the Proposal is its spec. Its parts, shared times and colours are in `src/upgrade-short/`, and its texts and part lengths are in `upgradeShort` in `src/storyboard.ts`. Its stills are `out/stills/UpgradeShort-*.png` and `out/stills/UpgradeZhTWShort-*.png`.
- Plan how Accept will check the visible result: which stills (`npm run stills`) show the change, and which rules each still must meet.
