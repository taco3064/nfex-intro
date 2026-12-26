import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { Bubble, ChatCard, Status } from './ChatPieces';
import { Heading, Note } from './Heading';
import { MenuPicture } from './MenuPicture';
import { go } from './motion';
import { menuColors } from './palette';
import type { MenuPartProps } from './props';

/** Part 2. The menu picture drops into a chat with Claude, which starts to read it. */
export const ChatPart: FC<MenuPartProps> = ({ language, texts }) => {
  const drop = go(useCurrentFrame(), 6, 20);
  return (
    <>
      <Heading language={language} text={texts.chat} />
      {/* The English request takes one line more. */}
      <ChatCard height={language === 'en' ? 784 : 740}>
        <div style={{ alignSelf: 'flex-end', height: 354 }}>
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
        <Bubble start={24}>{texts.ask}</Bubble>
        <Status start={46} done>{texts.connected}</Status>
        <Status start={64}>{texts.reading}</Status>
      </ChatCard>
      <Note>{texts.mock}</Note>
    </>
  );
};
