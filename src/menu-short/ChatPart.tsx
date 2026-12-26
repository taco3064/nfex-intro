import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { getChatTiming } from './chat-timing';
import { Bubble, ChatCard, Status } from './ChatPieces';
import { Heading, Note } from './Heading';
import { MenuPicture } from './MenuPicture';
import { go } from './motion';
import { menuColors } from './palette';
import type { MenuPartProps } from './props';

/**
 * Keeps the falling menu picture inside the chat card, so that it never covers the heading or the
 * label above. From the picture's box the clip reaches over the card's padding (40 px) to its top
 * and right edges, whose corner has a radius of 48 px, and over the gap below (24 px), because the
 * picture is a little taller than its box. On the left it leaves room for the picture while it is
 * still large.
 */
const INSIDE_CARD = 'inset(-40px -40px -24px -200px round 0 48px 0 0)';

/** Part 2. The menu picture drops into a chat with Claude, which starts to read it. */
export const ChatPart: FC<MenuPartProps> = ({ language, texts }) => {
  const { picture, request, connected, reading } = getChatTiming(language);
  const drop = go(useCurrentFrame(), picture, 20);
  return (
    <>
      <Heading language={language} text={texts.chat} />
      {/* The English request takes one line more. */}
      <ChatCard height={language === 'en' ? 784 : 740}>
        <div style={{ alignSelf: 'flex-end', height: 354, clipPath: INSIDE_CARD }}>
          <MenuPicture
            language={language}
            style={{
              width: 500,
              borderRadius: 28,
              border: `3px solid ${menuColors.line}`,
              transform: `translateY(${(1 - drop) * -420}px) scale(${1.5 - drop * 0.5}) rotate(${(1 - drop) * -8}deg)`,
              opacity: Math.min(1, drop * 3),
            }}
          />
        </div>
        <Bubble start={request}>{texts.ask}</Bubble>
        <Status start={connected} done>{texts.connected}</Status>
        <Status start={reading}>{texts.reading}</Status>
      </ChatCard>
      <Note>{texts.mock}</Note>
    </>
  );
};
