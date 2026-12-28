import type { FC } from 'react';
import { AbsoluteFill } from 'remotion';
import type { Language } from '../storyboard';
import { Picture } from './Picture';
import { Soundtrack } from './Soundtrack';
import { Texts } from './Texts';

/** The clay paintings Short in one language: its texts over the clay picture, and its sound. */
export const UpgradeShort: FC<{ readonly language: Language }> = ({ language }) => (
  <AbsoluteFill>
    <Picture />
    <Texts language={language} />
    <Soundtrack language={language} />
  </AbsoluteFill>
);
