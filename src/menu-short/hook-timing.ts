/**
 * When the phone with the ordering page moves in front of the menu picture, in frames of part 1.
 * This is the part's main action, so it must start with the part's sentence: not before the
 * sentence's first frame, and at most 0.5 seconds after it, in both languages.
 */
export const HOOK_PHONE = { start: 16, duration: 20 } as const;
