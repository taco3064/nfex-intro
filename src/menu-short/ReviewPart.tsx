import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { Bubble, ChatCard, Status } from './ChatPieces';
import { Heading, Note } from './Heading';
import { go, rise } from './motion';
import { Order } from './Order';
import { menuColors } from './palette';
import type { MenuPartProps } from './props';
import { getReviewStarts } from './review-timing';

/** Part 5. Claude shows the draft page, the manager approves it, and only then is it published. */
export const ReviewPart: FC<MenuPartProps> = ({ language, texts }) => {
  const { draft, approval, published } = getReviewStarts(language);
  return (
    <>
      <Heading language={language} text={texts.review} />
      <ChatCard height={690}>
        <div style={{ display: 'flex', gap: 28, alignItems: 'center', height: 330, ...rise(go(useCurrentFrame(), draft)) }}>
          <div
            style={{
              width: 230,
              height: 330,
              borderRadius: 26,
              overflow: 'hidden',
              border: `4px solid ${menuColors.line}`,
              flexShrink: 0,
            }}
          >
            <Order language={language} />
          </div>
          <div style={{ fontSize: 38, lineHeight: 1.45, fontWeight: 500, color: menuColors.text }}>{texts.draft}</div>
        </div>
        <Bubble start={approval}>{texts.approve}</Bubble>
        <div style={{ marginTop: 20 }}>
          <Status start={published} done>
            <span style={{ fontSize: 50, fontWeight: 800 }}>{texts.published}</span>
          </Status>
        </div>
      </ChatCard>
      <Note>{texts.mock}</Note>
    </>
  );
};
