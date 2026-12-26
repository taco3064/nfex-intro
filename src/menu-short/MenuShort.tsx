import type { FC, ReactNode } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { TRANSITION_FRAMES } from '../storyboard';
import type { Language, MenuPart } from '../storyboard';
import { colors, easings, fonts } from '../theme';
import { CasePart } from './CasePart';
import { ChatPart } from './ChatPart';
import { getMenuTexts } from './copy';
import { DishesPart } from './DishesPart';
import { EndPart } from './EndPart';
import { GuestPart } from './GuestPart';
import { HookPart } from './HookPart';
import { go } from './motion';
import { MenuNarration } from './Narration';
import { stageColors } from './palette';
import type { MenuPartProps } from './props';
import { ReviewPart } from './ReviewPart';
import { MenuSoundtrack } from './Soundtrack';
import { ThemePart } from './ThemePart';
import { getMenuPartTimings, getMenuShortFrames } from './timing';

const parts: Readonly<Record<MenuPart, { readonly Part: FC<MenuPartProps>; readonly background: string }>> = {
  hook: { Part: HookPart, background: stageColors.background },
  chat: { Part: ChatPart, background: stageColors.background },
  theme: { Part: ThemePart, background: stageColors.background },
  dishes: { Part: DishesPart, background: stageColors.background },
  review: { Part: ReviewPart, background: stageColors.background },
  guest: { Part: GuestPart, background: stageColors.background },
  case: { Part: CasePart, background: colors.background },
  end: { Part: EndPart, background: colors.background },
};

/** Slides a part up over the one before it. The film's first part is simply there. */
const Slide: FC<{ readonly isFirst: boolean; readonly background: string; readonly children: ReactNode }> = ({
  isFirst,
  background,
  children,
}) => {
  const frame = useCurrentFrame();
  const progress = isFirst ? 1 : go(frame, 0, TRANSITION_FRAMES, easings.move);
  return (
    <AbsoluteFill style={{ background, transform: `translateY(${(1 - progress) * 100}%)`, overflow: 'hidden' }}>
      {children}
    </AbsoluteFill>
  );
};

/**
 * The menu case Short in one language: eight parts, each sliding in over the one before it, with
 * narration, music and one logo sound. Every part but the last stays for the length of the slide
 * that covers it, so the film is as long as its parts added up.
 */
export const MenuShort: FC<{ readonly language: Language }> = ({ language }) => {
  const texts = getMenuTexts(language);
  return (
    <AbsoluteFill style={{ background: stageColors.background, fontFamily: fonts.body }}>
      {getMenuPartTimings(language).map(({ id, from, to }, index) => {
        const { Part, background } = parts[id];
        return (
          <Sequence
            key={id}
            name={id}
            from={from}
            durationInFrames={Math.min(getMenuShortFrames(language), to + TRANSITION_FRAMES) - from}
          >
            <Slide isFirst={index === 0} background={background}>
              <Part language={language} texts={texts} />
            </Slide>
          </Sequence>
        );
      })}
      <MenuNarration language={language} />
      <MenuSoundtrack language={language} />
    </AbsoluteFill>
  );
};
