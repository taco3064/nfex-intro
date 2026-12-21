export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/** Overlap between two neighbouring scenes in the film. */
export const TRANSITION_FRAMES = 12;

export type SceneId = 'Scene1' | 'Scene2' | 'Scene3' | 'Scene4' | 'Scene5' | 'Scene6' | 'Scene7';

/** The film's languages. English is the only source of the copy; the others translate it. */
export const LANGUAGES = ['en', 'zh-TW'] as const;

export type Language = typeof LANGUAGES[number];

export type Translation = {
  readonly text: string;
  /**
   * The fingerprint (src/fingerprint.ts) of the English sentence this translates. When the
   * English changes, `npm test` fails until both the translation and this value are updated.
   */
  readonly sourceFingerprint: string;
};

/** One sentence as it is spoken and captioned in one language. */
export type SpokenSentence = {
  /** Also names the voice clip: public/voice/<language>/<id>.wav. */
  readonly id: string;
  readonly text: string;
};

export type Sentence = SpokenSentence & {
  /** Every sentence of the film has one; only scenes made up for a test may leave it out. */
  readonly zhTW?: Translation;
};

export type Scene = {
  readonly id: SceneId;
  readonly title: string;
  readonly seconds: number;
  readonly narration: readonly Sentence[];
  /** The sentence the Nibfin logo arrives with, in the scenes that show it. */
  readonly logoSentenceId?: string;
};

/** The film's scenes in order. The film is exactly as long as their lengths added up. */
export const storyboard: readonly Scene[] = [
  {
    id: 'Scene1',
    title: 'Hook',
    seconds: 8.2,
    narration: [
      {
        id: 'scene1-1',
        text: 'Close the chat.',
        zhTW: { text: '關掉聊天視窗。', sourceFingerprint: '3c97436ad007' },
      },
      {
        id: 'scene1-2',
        text: 'Your project keeps moving.',
        zhTW: { text: '你的專案會繼續前進。', sourceFingerprint: 'b5d8ec9a5a9a' },
      },
      {
        id: 'scene1-3',
        text: 'Nibfin carries it from plan to merged, verified code.',
        zhTW: { text: 'Nibfin 帶著它，從規劃走到合併並驗證過的程式碼。', sourceFingerprint: 'befa0199330b' },
      },
    ],
    logoSentenceId: 'scene1-3',
  },
  {
    id: 'Scene2',
    title: 'Proposal',
    seconds: 10,
    narration: [
      {
        id: 'scene2-1',
        text: 'Your project starts as a Proposal.',
        zhTW: { text: '你的專案從一份 Proposal 開始。', sourceFingerprint: 'ed16691f9c52' },
      },
      {
        id: 'scene2-2',
        text: 'Every rule gets a number, and every change follows one.',
        zhTW: { text: '每條規則都有編號，每次改動都對應一條。', sourceFingerprint: '12a2300dab89' },
      },
      {
        id: 'scene2-3',
        text: 'One source of truth.',
        zhTW: { text: '依據只有這一份。', sourceFingerprint: 'af70f5f7b85a' },
      },
    ],
  },
  {
    id: 'Scene3',
    title: 'Plan in chat',
    seconds: 12,
    narration: [
      {
        id: 'scene3-1',
        text: 'Describe your project in a chat.',
        zhTW: { text: '在聊天裡描述你的專案。', sourceFingerprint: '47c7bca0d501' },
      },
      {
        id: 'scene3-2',
        text: 'Nibfin splits the work into Issues, each small enough to check.',
        zhTW: { text: 'Nibfin 把工作拆成多張 Issue，每張都小到能檢查。', sourceFingerprint: '16fa108b9b14' },
      },
      {
        id: 'scene3-3',
        text: 'Blocked by arrows decide the order.',
        zhTW: { text: 'Blocked by 箭頭決定先後順序。', sourceFingerprint: '88ab2eea4676' },
      },
    ],
  },
  {
    id: 'Scene4',
    title: 'Your station builds',
    seconds: 12,
    narration: [
      {
        id: 'scene4-1',
        text: 'Your station picks up each Issue.',
        zhTW: { text: '你的工作站會接手每張 Issue。', sourceFingerprint: '530e8bf53203' },
      },
      {
        id: 'scene4-2',
        text: 'It shapes, delivers, reviews, and merges the work.',
        zhTW: { text: '它負責規劃、實作、審查，再合併成果。', sourceFingerprint: '2bc54877029c' },
      },
      {
        id: 'scene4-3',
        text: 'The work runs on your machine, with your own Claude subscription.',
        zhTW: { text: '工作在你的電腦上執行，用你自己的 Claude 訂閱。', sourceFingerprint: '5bd95796b21c' },
      },
    ],
  },
  {
    id: 'Scene5',
    title: 'Verify after merge',
    seconds: 12,
    narration: [
      {
        id: 'scene5-1',
        text: 'After each merge, Nibfin runs your tests and deployment again.',
        zhTW: { text: '每次合併後，Nibfin 會重跑你的測試和部署。', sourceFingerprint: '2c7e025280ca' },
      },
      {
        id: 'scene5-2',
        text: 'If a run fails, a fix Issue finds its owner.',
        zhTW: { text: '如果失敗，修正的 Issue 會找到負責人。', sourceFingerprint: 'f6456b9a73b9' },
      },
      {
        id: 'scene5-3',
        text: 'The fix follows the same flow.',
        zhTW: { text: '修正也走同樣的流程。', sourceFingerprint: 'ecf09deb0547' },
      },
    ],
  },
  {
    id: 'Scene6',
    title: 'When it needs you',
    seconds: 10,
    narration: [
      {
        id: 'scene6-1',
        text: 'Some choices are yours.',
        zhTW: { text: '有些選擇由你決定。', sourceFingerprint: '883d7278c504' },
      },
      {
        id: 'scene6-2',
        text: 'Nibfin marks the Issue pending and asks one clear question.',
        zhTW: { text: 'Nibfin 把 Issue 標成 pending，問你一個清楚的問題。', sourceFingerprint: '2d62b09377bd' },
      },
      {
        id: 'scene6-3',
        text: 'You answer, and work continues.',
        zhTW: { text: '你回答後，工作就繼續。', sourceFingerprint: '46a0fb35e14a' },
      },
    ],
  },
  {
    id: 'Scene7',
    title: 'Outro',
    seconds: 11,
    narration: [
      {
        id: 'scene7-1',
        text: 'This is Nibfin.',
        zhTW: { text: '這就是 Nibfin。', sourceFingerprint: '964c0c874179' },
      },
      {
        id: 'scene7-2',
        text: 'Hand over the whole project, not a task.',
        zhTW: { text: '交出整個專案，而不是一項任務。', sourceFingerprint: '9244248d6136' },
      },
      {
        id: 'scene7-3',
        text: 'Start with your own repository today.',
        zhTW: { text: '今天就從你自己的儲存庫開始。', sourceFingerprint: '09455de34fa4' },
      },
    ],
    logoSentenceId: 'scene7-1',
  },
];

export const getScene = (id: SceneId): Scene => {
  const scene = storyboard.find(candidate => candidate.id === id);
  if (!scene) {
    throw new Error(`The storyboard has no scene "${id}".`);
  }
  return scene;
};

/** A scene's sentences in one language. */
export const getNarration = (scene: Scene, language: Language): SpokenSentence[] =>
  scene.narration.map(({ id, text, zhTW }) => {
    if (language === 'en') {
      return { id, text };
    }
    if (!zhTW) {
      throw new Error(`The sentence "${id}" has no ${language} translation.`);
    }
    return { id, text: zhTW.text };
  });
