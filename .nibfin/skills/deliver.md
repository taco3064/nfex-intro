# Project notes for Deliver: Nibfin intro video

## Skills to follow
- Remotion: follow the Remotion Agent Skills in `.claude/skills/` (start with `remotion-best-practices`; `remotion-markup` for animation, layout, typography, timing and audio; `remotion-captions` for captions; `remotion-render` for renders). If they are not installed yet, install them with `npx remotion skills add` as the official Remotion docs describe.
- Visual design: follow `.claude/skills/video-design/SKILL.md` (and its `critique.md`) for colour, type scale and layout. Use only its rules; this project does not use that toolkit's scripts, `project.json` or cloud tools. The Proposal and `src/theme.ts` win where they differ.

## House rules
- Every colour, font and easing curve comes from `src/theme.ts`; never write a raw colour or a linear move in a scene.
- Time everything from the scene's narration in `src/storyboard.ts` and the measured voice clips, never from hard-coded seconds that ignore them.
- Keep pacing tight: something visibly changes at least every 3 seconds, a scene's main action starts within 0.5 s of its sentence, and text (other than captions) stays on screen at least 2 seconds.
- Before you finish, run `npm run stills` and look at every still of the scenes you changed: text inside the 5% safe area, no clipping or overlap, no more than 3 text blocks at once, readable contrast. Fix what you see before handing over.
- Do not commit `out/`.
- The film has an English and a Traditional Chinese version (Proposal R1.9). English is the only source of the copy (R2.20): when you change any English narration sentence or on-screen text, update its Traditional Chinese translation in the same change and regenerate the affected voice clips of both languages (`npm run voice -- <language>`, R5.13). Check your changed scenes in both versions.
