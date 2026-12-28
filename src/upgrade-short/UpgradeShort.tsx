import { Audio } from '@remotion/media';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame, useDelayRender } from 'remotion';
import { FPS } from '../storyboard';
import type { Language, UpgradePart } from '../storyboard';
import { loadUpgradeAssets } from './assets';
import { drawChat } from './chat';
import { getUpgradeTexts } from './copy';
import { drawDawn } from './dawn';
import { HEIGHT, WIDTH } from './draw';
import { drawEnd } from './end';
import { drawFirstError } from './first-error';
import { drawFish } from './fish';
import { drawNews } from './news';
import type { DrawPart } from './part';
import { drawPress } from './press';
import { upgradePartTimings } from './timing';

const parts: Readonly<Record<UpgradePart, DrawPart>> = {
  'press': drawPress,
  'news': drawNews,
  'first-error': drawFirstError,
  'chat': drawChat,
  'dawn': drawDawn,
  'fish': drawFish,
  'end': drawEnd,
};

/**
 * The upgrade horror Short in one language: one canvas, painted anew for every frame from the frame
 * number alone. Nothing is painted, and no frame is rendered, before its fonts and logo are loaded.
 * Its only sound is one track of effects, the same for both languages.
 */
export const UpgradeShort: FC<{ readonly language: Language }> = ({ language }) => {
  const frame = useCurrentFrame();
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender('Loading the fonts and the logo of the upgrade horror Short'));
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    loadUpgradeAssets(language).then(setLogo, cancelRender);
  }, [language, cancelRender]);

  useLayoutEffect(() => {
    const context = canvas.current?.getContext('2d');
    const part = upgradePartTimings.find(({ from, to }) => frame >= from && frame < to);
    if (!context || !logo || !part) {
      return;
    }
    // Clears the canvas and sets its transform, alpha, shadow and clip back to their defaults.
    context.reset();
    parts[part.id](context, { seconds: frame / FPS, language, texts: getUpgradeTexts(language), logo });
    continueRender(handle);
  }, [frame, language, logo, continueRender, handle]);

  return (
    <AbsoluteFill>
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} />
      <Audio name="Sound effects" src={staticFile('music/effects-upgrade-short.wav')} />
    </AbsoluteFill>
  );
};
