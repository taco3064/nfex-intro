import type { CSSProperties, FC } from 'react';
import { Img, staticFile } from 'remotion';
import type { Language } from '../storyboard';

/** The fictional restaurant's menu in one language, 2520×1782 px. */
export const MenuPicture: FC<{ readonly language: Language; readonly style: CSSProperties }> = ({ language, style }) => (
  <Img src={staticFile(`menu-case/menu-${language}.png`)} style={style} />
);
