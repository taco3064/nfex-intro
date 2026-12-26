import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { colors, fonts } from '../theme';
import { Heading } from './Heading';
import { column } from './layout';
import { go, rise } from './motion';
import type { MenuPartProps } from './props';

/** Part 7. The facts of the case: what Nibfin built, how long it took, and what people did. */
export const CasePart: FC<MenuPartProps> = ({ language, texts }) => {
  const frame = useCurrentFrame();
  const facts = [
    { value: texts.factTime, detail: texts.factTimeDetail, color: colors.accent },
    { value: texts.factIssues, detail: texts.factIssuesDetail, color: colors.success },
  ];
  return (
    <>
      <Heading language={language} text={texts.made} start={2} duration={14} color={colors.text} letterSpacing={0} />
      <div
        style={{
          position: 'absolute',
          left: column.left,
          top: 512,
          fontSize: 38,
          color: colors.secondary,
          ...rise(go(frame, 12), 30),
        }}
      >
        {texts.client}
      </div>
      {facts.map(({ value, detail, color }, index) => (
        <div
          key={value}
          style={{
            position: 'absolute',
            left: column.left,
            top: 610 + index * 270,
            width: column.width,
            height: 240,
            boxSizing: 'border-box',
            borderRadius: 40,
            padding: '36px 44px',
            background: colors.surface,
            border: `3px solid ${colors.borderSubtle}`,
            color: colors.text,
            ...rise(go(frame, 24 + index * 22)),
          }}
        >
          <div style={{ fontFamily: fonts.heading, fontSize: 100, lineHeight: 1.05, fontWeight: 800, color }}>{value}</div>
          <div style={{ fontSize: 40, marginTop: 14, fontWeight: 500 }}>{detail}</div>
        </div>
      ))}
      <div
        style={{
          position: 'absolute',
          left: column.left,
          top: 1170,
          width: column.width,
          fontSize: 38,
          lineHeight: 1.4,
          color: colors.secondary,
          ...rise(go(frame, 70), 30),
        }}
      >
        {texts.people}
      </div>
    </>
  );
};
