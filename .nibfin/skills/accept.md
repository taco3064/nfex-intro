# Project notes for Accept: Nibfin intro video

A video's correctness is partly visual, so Accept looks at it, not only at test output. The film has an English and a Traditional Chinese version (R1.9); once the Chinese version exists, every check below applies to both.

1. Run the repository checks, then `npm run stills`.
2. Open every still of the scenes the change touches and check, against the Proposal:
   - the scene shows what its storyboard rule (R2.1 to R2.7) describes, and only one main idea (R2.12);
   - all text sits inside the 5% safe area (R1.7), nothing is clipped or overlapping, at most 3 text blocks (R4.14), contrast at least 4.5:1 (R4.13), colours and type from `src/theme.ts`;
   - the start, middle and end stills differ visibly (R2.13), and the first scene shows motion and text early (R2.11).
3. For timing rules (R2.14 to R2.17, R5.4, R5.5) read `src/storyboard.ts` and the measured clip lengths and check the numbers.
4. Judge the look with `.claude/skills/video-design/critique.md` as the checklist. A still that looks generic, busy or unbalanced under those rules fails, with the still and the rule named.
5. When the change touches sound, render it with `npm run render` and measure loudness with Remotion's bundled ffmpeg (for each of `out/intro.mp4` and `out/intro-zh-TW.mp4`: `npx remotion ffmpeg -i <film> -vn -af loudnorm=print_format=json -f null -`, read `input_i` and `input_tp`; the bundled ffmpeg has no `ebur128`): integrated -14 LUFS within 1 LU, true peak at most -1 dBTP (R5.6).
6. Check that each Traditional Chinese text and sentence still says what its English source says (R2.18, R2.20), with the product terms and the address left in English (R1.4).
