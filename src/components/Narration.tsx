import { Audio } from '@remotion/media';
import type { FC } from 'react';
import { AbsoluteFill, Sequence, staticFile } from 'remotion';
import { NARRATION_VOLUME } from '../mix';
import { inLanguage, storyboard } from '../storyboard';
import type { Language } from '../storyboard';
import { colors, fonts, fontSizes, safeArea } from '../theme';
import { getSceneStartFrame, getSentenceTimings } from '../timing';

const Caption: FC<{ readonly text: string }> = ({ text }) => (
  <AbsoluteFill
    style={{
      alignItems: 'center',
      justifyContent: 'flex-end',
      padding: `${safeArea.vertical}px ${safeArea.horizontal}px`,
    }}
  >
    <div
      style={{
        backgroundColor: colors.surface,
        borderRadius: 12,
        color: colors.text,
        fontFamily: fonts.body,
        fontSize: fontSizes.label,
        lineHeight: 1.2,
        padding: '12px 28px',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  </AbsoluteFill>
);

/**
 * The film's voice: every sentence's clip with the sentence as its caption.
 * Both sit in one Sequence, so a caption is on screen exactly while its clip
 * plays. It has no fade for the same reason.
 */
export const Narration: FC<{ readonly language: Language }> = ({ language }) => storyboard.flatMap(scene =>
  getSentenceTimings(inLanguage(scene, language)).map(({ id, text, start, end }) => (
    <Sequence
      key={id}
      name={text}
      from={getSceneStartFrame(scene.id, language) + start}
      durationInFrames={end - start}
    >
      <Audio src={staticFile(`voice/${language}/${id}.wav`)} volume={NARRATION_VOLUME} />
      <Caption text={text} />
    </Sequence>
  )));
