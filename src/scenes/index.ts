import type { FC } from 'react';
import type { Language, SceneId } from '../storyboard';
import { Scene1 } from './Scene1';
import { Scene2 } from './Scene2';
import { Scene3 } from './Scene3';
import { Scene4 } from './Scene4';
import { Scene5 } from './Scene5';
import { Scene6 } from './Scene6';
import { Scene7 } from './Scene7';

export const sceneComponents: Readonly<Record<SceneId, FC<{ readonly language: Language }>>> = {
  Scene1,
  Scene2,
  Scene3,
  Scene4,
  Scene5,
  Scene6,
  Scene7,
};
