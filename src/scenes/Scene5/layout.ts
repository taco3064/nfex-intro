/** Positions on the 1920x1080 frame. Everything ends above y = 820, which stays free for captions. */
export const LINE_Y = 350;
export const STOP_RADIUS = 60;
export const LABEL_TOP = 206;

/** The line's start point and its three stops, evenly spaced. */
export const START_X = 230;
export const TEST_X = 690;
export const DEPLOY_X = 1150;
export const E2E_X = 1610;

/** The owner and the card share this height, so the arrow between them runs level. */
export const LOOP_Y = 640;
export const OWNER_RADIUS = 60;

export const CARD = { left: 990, top: 530, width: 780, height: 220 } as const;
