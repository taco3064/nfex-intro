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
   * The fingerprint (src/fingerprint.ts) of the English text this translates. When the
   * English changes, `npm test` fails until both the translation and this value are updated.
   */
  readonly sourceFingerprint: string;
};

/** A text drawn in a scene. Each language breaks its own lines, with \n. */
export type ScreenText = {
  readonly text: string;
  /** Every text of the film has one; only scenes made up for a test may leave it out. */
  readonly zhTW?: Translation;
};

/** One sentence as it is spoken and captioned in one language. */
export type SpokenSentence = {
  /** Also names the voice clip: public/voice/<language>/<id>.wav. */
  readonly id: string;
  readonly text: string;
};

export type Sentence = SpokenSentence & {
  /** Every sentence of the films has one; only scenes made up for a test may leave it out. */
  readonly zhTW?: Translation;
};

/** One scene in every language. Components and timing code take it in one language, from inLanguage(). */
export type Scene = {
  readonly id: SceneId;
  readonly title: string;
  readonly seconds: Readonly<Record<Language, number>>;
  readonly narration: readonly Sentence[];
  /**
   * The words drawn in the scene, by name. Names that are the same in every language, such as
   * rule ids, stage names and the website address, stay in the scene's components.
   */
  readonly texts: Readonly<Record<string, ScreenText>>;
  /** The sentence the Nibfin logo arrives with, in the scenes that show it. */
  readonly logoSentenceId?: string;
};

/** One scene as one language's film shows it. */
export type LocalizedScene<TextName extends string = string> = {
  readonly id: SceneId;
  readonly title: string;
  readonly language: Language;
  readonly seconds: number;
  readonly narration: readonly SpokenSentence[];
  readonly texts: Readonly<Record<TextName, string>>;
  readonly logoSentenceId?: string;
};

const scenes = [
  {
    id: 'Scene1',
    title: 'Hook',
    seconds: { 'en': 8.2, 'zh-TW': 10.7 },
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
    // Its two headline lines are its first two sentences.
    texts: {},
    logoSentenceId: 'scene1-3',
  },
  {
    id: 'Scene2',
    title: 'Proposal',
    seconds: { 'en': 10, 'zh-TW': 10.6 },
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
    texts: {
      rule1: {
        text: 'Guests can\ncheck out.',
        zhTW: { text: '訪客可以\n直接結帳。', sourceFingerprint: 'f38ed1b97cc1' },
      },
      rule2: {
        text: 'Every order\ngets a receipt.',
        zhTW: { text: '每筆訂單\n都有收據。', sourceFingerprint: '1521e712feea' },
      },
      rule3: {
        text: 'Refunds take\none click.',
        zhTW: { text: '退款只要\n按一下。', sourceFingerprint: '51f3194c22d3' },
      },
      label: {
        text: 'One source\nof truth',
        zhTW: { text: '依據只有\n這一份', sourceFingerprint: '40e6e326f91d' },
      },
    },
  },
  {
    id: 'Scene3',
    title: 'Plan in chat',
    seconds: { 'en': 12, 'zh-TW': 12 },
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
    texts: {
      request: {
        text: 'Shoppers lose their cart when they leave.\nCan we keep it?',
        zhTW: { text: '客人一離開，購物車就清空了。\n可以保留嗎？', sourceFingerprint: '3ae47020a8cd' },
      },
      firstIssue: {
        text: 'Keep a shopper\'s cart between visits',
        zhTW: { text: '讓客人的購物車留到下次造訪', sourceFingerprint: '35c42487ae2e' },
      },
      secondIssue: {
        text: 'Restore the cart at sign-in',
        zhTW: { text: '登入時還原購物車', sourceFingerprint: '2e8f46bbabd1' },
      },
      thirdIssue: {
        text: 'Email a cart reminder',
        zhTW: { text: '寄送購物車提醒信', sourceFingerprint: '5032b3426f72' },
      },
    },
  },
  {
    id: 'Scene4',
    title: 'Your station builds',
    seconds: { 'en': 12, 'zh-TW': 12.7 },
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
    // A text that another one follows on the same line ends with its language's space, if it has one.
    texts: {
      issue: {
        text: 'Keep a shopper\'s cart\nbetween visits',
        zhTW: { text: '讓客人的購物車\n留到下次造訪', sourceFingerprint: 'f89d0553997d' },
      },
      merged: {
        text: 'Merged',
        zhTW: { text: '已合併', sourceFingerprint: 'bd0a06202c44' },
      },
      statementFirstLine: {
        text: 'The work runs on your own machine,',
        zhTW: { text: '工作在你自己的電腦上執行，', sourceFingerprint: 'e818b5afb4a0' },
      },
      statementSecondLineStart: {
        text: 'with ',
        zhTW: { text: '用', sourceFingerprint: '9faea861308f' },
      },
      statementUnderlined: {
        text: 'your own Claude subscription',
        zhTW: { text: '你自己的 Claude 訂閱', sourceFingerprint: 'cec3ad440dbe' },
      },
    },
  },
  {
    id: 'Scene5',
    title: 'Verify after merge',
    seconds: { 'en': 12, 'zh-TW': 11.2 },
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
    // A text that another one follows on the same line ends with its language's space, if it has one.
    texts: {
      fixIssue: {
        text: 'Fix checkout after deploy',
        zhTW: { text: '修正部署後的結帳問題', sourceFingerprint: 'e80087fa27fd' },
      },
      owner: {
        text: 'Owner: ',
        zhTW: { text: '負責人：', sourceFingerprint: '60d5bbcba717' },
      },
    },
  },
  {
    id: 'Scene6',
    title: 'When it needs you',
    seconds: { 'en': 10, 'zh-TW': 10.2 },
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
    texts: {
      statement: {
        text: 'Nibfin asks only when a person must decide',
        zhTW: { text: '只有必須由人決定時，Nibfin 才會發問', sourceFingerprint: '695b67804fa5' },
      },
    },
  },
  {
    id: 'Scene7',
    title: 'Outro',
    seconds: { 'en': 11, 'zh-TW': 10 },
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
    texts: {
      statement: {
        text: 'Hand over the whole project,\nnot a task.',
        zhTW: { text: '交出整個專案，\n而不是一項任務。', sourceFingerprint: 'e14089ab24ba' },
      },
    },
    logoSentenceId: 'scene7-1',
  },
] as const satisfies readonly Scene[];

/** The film's scenes in order. In each language, the film is exactly as long as their lengths added up. */
export const storyboard: readonly Scene[] = scenes;

type SceneWithId<Id extends SceneId> = Extract<typeof scenes[number], { readonly id: Id }>;

export const getScene = <Id extends SceneId>(id: Id): SceneWithId<Id> => {
  const scene = scenes.find((candidate): candidate is SceneWithId<Id> => candidate.id === id);
  if (!scene) {
    throw new Error(`The storyboard has no scene "${id}".`);
  }
  return scene;
};

/** One sentence in one language. A missing translation is an error. */
const getSpokenSentence = ({ id, text, zhTW }: Sentence, language: Language): SpokenSentence => {
  if (language === 'en') {
    return { id, text };
  }
  if (!zhTW) {
    throw new Error(`The sentence "${id}" has no ${language} translation.`);
  }
  return { id, text: zhTW.text };
};

/** A scene's sentences in one language. */
export const getNarration = (scene: Scene, language: Language): SpokenSentence[] =>
  scene.narration.map(sentence => getSpokenSentence(sentence, language));

/** A scene in one language: its length, sentences and on-screen texts. */
export const inLanguage = <Source extends Scene>(
  scene: Source,
  language: Language,
): LocalizedScene<Extract<keyof Source['texts'], string>> => {
  const texts = Object.entries(scene.texts).map(([name, { text, zhTW }]) => {
    if (language === 'en') {
      return [name, text];
    }
    if (!zhTW) {
      throw new Error(`The text "${name}" of ${scene.id} has no ${language} translation.`);
    }
    return [name, zhTW.text];
  });
  return {
    id: scene.id,
    title: scene.title,
    language,
    seconds: scene.seconds[language],
    narration: getNarration(scene, language),
    texts: Object.fromEntries(texts),
    logoSentenceId: scene.logoSentenceId,
  };
};

/** The vertical short for YouTube Shorts: one film per language, cut from sentences the long film already speaks. */
export type Short = {
  /** The short's length in each language. Its music bed is made for exactly this long. */
  readonly seconds: Readonly<Record<Language, number>>;
  /** The line the short opens on, next to the merged PR. */
  readonly tagline: ScreenText;
  /**
   * The ids of the long film's sentences the short speaks, in order. They reuse the committed
   * voice clips, so both languages speak the same ids. The last one is spoken as the end logo arrives.
   */
  readonly narration: readonly string[];
};

export const short = {
  seconds: { 'en': 21, 'zh-TW': 25 },
  tagline: {
    text: 'Drop an Issue.\nGet merged, verified code.',
    zhTW: { text: '丟一張 Issue，\n得到合併並驗證過的\n程式碼。', sourceFingerprint: '096c0c548524' },
  },
  // Chosen to fit 20 to 30 seconds in Chinese, whose sentences are the longer ones.
  narration: ['scene3-2', 'scene4-1', 'scene4-2', 'scene1-3', 'scene7-1'],
} as const satisfies Short;

/** The short's tagline in one language. */
export const getTagline = (language: Language): string => {
  if (language === 'en') {
    return short.tagline.text;
  }
  return short.tagline.zhTW.text;
};

/** The parts of the menu case Short, in the order it shows them. */
export const MENU_PARTS = ['hook', 'chat', 'theme', 'dishes', 'review', 'guest', 'case', 'end'] as const;

export type MenuPart = typeof MENU_PARTS[number];

/** The menu case Short: how a restaurant's menu picture becomes its ordering page. */
export type MenuShort = {
  /**
   * Each part's length in frames, per language: at least its sentence plus 1 second. Each
   * language's music bed is made for their sum.
   */
  readonly frames: Readonly<Record<Language, Readonly<Record<MenuPart, number>>>>;
  /** The sentence each part speaks. */
  readonly narration: Readonly<Record<MenuPart, Sentence>>;
  /**
   * The words the film draws, by name. The website address and the color codes are the same in
   * every language, so they stay in the film's components.
   */
  readonly texts: Readonly<Record<string, ScreenText>>;
};

export const menuShort = {
  frames: {
    'en': { hook: 119, chat: 90, theme: 125, dishes: 110, review: 117, guest: 211, case: 191, end: 90 },
    'zh-TW': { hook: 100, chat: 90, theme: 125, dishes: 110, review: 108, guest: 211, case: 219, end: 90 },
  },
  narration: {
    hook: {
      id: 'menu-hook',
      text: 'One menu picture becomes an ordering page.',
      zhTW: { text: '一張菜單，變成點餐網頁。', sourceFingerprint: '7d3eadb6d6d8' },
    },
    chat: {
      id: 'menu-chat',
      text: 'Send the picture to Claude.',
      zhTW: { text: '把菜單圖傳給 Claude。', sourceFingerprint: '1b869e26aa48' },
    },
    theme: {
      id: 'menu-theme',
      text: 'It reads the colors, the font and the corners.',
      zhTW: { text: '它會讀出顏色、字體和圓角。', sourceFingerprint: 'e2ba4d008d0c' },
    },
    dishes: {
      id: 'menu-dishes',
      text: 'Then it sorts every dish into a category.',
      zhTW: { text: '再把每道菜分好類。', sourceFingerprint: 'ade027f73e47' },
    },
    review: {
      id: 'menu-review',
      text: 'A manager checks the draft before it goes live.',
      zhTW: { text: '管理人員看過草稿，才會發布。', sourceFingerprint: '52cd011808b1' },
    },
    guest: {
      id: 'menu-guest',
      text: 'Guests open a link, pick their dishes and send the order.',
      zhTW: { text: '客人打開連結，選好餐點就能送出。', sourceFingerprint: '4dc43099f90b' },
    },
    case: {
      id: 'menu-case',
      text: 'Nibfin built the whole system in 25 hours, starting from an empty repo.',
      zhTW: { text: 'Nibfin 從空的 repo 開始，只花 25 小時就做好整套系統。', sourceFingerprint: '5c79090c6237' },
    },
    end: {
      id: 'menu-end',
      text: 'Built with Nibfin.',
      zhTW: { text: '用 Nibfin 打造。', sourceFingerprint: '61a2cd4a7151' },
    },
  },
  texts: {
    // Part 1: the menu picture becomes the ordering page. Only the English page was translated, so only the English label says so.
    hook: {
      text: 'One menu picture.\nOne ordering page.',
      zhTW: { text: '一張菜單，\n變成點餐網頁', sourceFingerprint: '194bc57e5495' },
    },
    demo: {
      text: 'Fictional restaurant, page translated for this video',
      zhTW: { text: '示範用虛構店家', sourceFingerprint: '845354646411' },
    },
    // Part 2: the menu picture goes to Claude. The label is also in part 5.
    chat: {
      text: 'Send the menu\nto Claude',
      zhTW: { text: '把菜單圖\n傳給 Claude', sourceFingerprint: '07aa9c728cd4' },
    },
    mock: {
      text: 'Chat recreated for this video',
      zhTW: { text: '對話為示意畫面', sourceFingerprint: '4cbaa06aa057' },
    },
    ask: {
      text: 'Here is our new menu. Please update the ordering page.',
      zhTW: { text: '這是我們的新菜單，幫我更新點餐頁', sourceFingerprint: '498ce48bd845' },
    },
    connected: {
      text: 'Restaurant MCP connected',
      zhTW: { text: '餐廳的 MCP 已連接', sourceFingerprint: 'c4ff2ce7d1da' },
    },
    reading: {
      text: 'Reading the menu',
      zhTW: { text: '正在讀取菜單', sourceFingerprint: '07f2c1ac4adc' },
    },
    // Part 3: the colors, the font and the corners.
    theme: {
      text: 'It reads the design:\ncolors, font, corners',
      zhTW: { text: '先看懂菜單設計：\n顏色、字體、圓角', sourceFingerprint: 'e5d77f082c29' },
    },
    swatchMain: {
      text: 'Main',
      zhTW: { text: '主色', sourceFingerprint: 'eb814be3ca3b' },
    },
    swatchText: {
      text: 'Text',
      zhTW: { text: '文字', sourceFingerprint: '71988c4d8e08' },
    },
    swatchPage: {
      text: 'Page',
      zhTW: { text: '背景', sourceFingerprint: '0a30a815d67d' },
    },
    swatchAccent: {
      text: 'Accent',
      zhTW: { text: '點綴', sourceFingerprint: 'a5c6fb18c9af' },
    },
    font: {
      text: 'Font: sans serif',
      zhTW: { text: '字體：黑體', sourceFingerprint: 'ea0764a0325e' },
    },
    corners: {
      text: 'Corners: 14',
      zhTW: { text: '圓角：14', sourceFingerprint: 'b83bd404abb6' },
    },
    // Part 4: every dish, sorted. The counter fills in {dishes} and {categories}; no dishes yet counts as several of both.
    dishes: {
      text: 'Then every dish, sorted',
      zhTW: { text: '再讀出每道菜並分類', sourceFingerprint: 'c5a1191fbae0' },
    },
    counterOneDish: {
      text: '{dishes} dish, {categories} category',
      zhTW: { text: '{dishes} 道菜，{categories} 個分類', sourceFingerprint: '6c13e1248d43' },
    },
    counterOneCategory: {
      text: '{dishes} dishes, {categories} category',
      zhTW: { text: '{dishes} 道菜，{categories} 個分類', sourceFingerprint: 'ad856bb52076' },
    },
    counterSeveral: {
      text: '{dishes} dishes, {categories} categories',
      zhTW: { text: '{dishes} 道菜，{categories} 個分類', sourceFingerprint: '7e9ac562d160' },
    },
    categoryBrunch: {
      text: 'Brunch Plates',
      zhTW: { text: '暖陽早午餐盤', sourceFingerprint: 'e57f7d8ba5b4' },
    },
    categoryToast: {
      text: 'Thick Toast',
      zhTW: { text: '手工厚片吐司', sourceFingerprint: 'dc2abce37b45' },
    },
    categoryPasta: {
      text: 'Risotto & Pasta',
      zhTW: { text: '燉飯與義大利麵', sourceFingerprint: 'd888c4d23331' },
    },
    categorySalad: {
      text: 'Salad & Soup',
      zhTW: { text: '溫沙拉與湯', sourceFingerprint: '6bd083527511' },
    },
    categorySnacks: {
      text: 'Snacks',
      zhTW: { text: '小點拼盤', sourceFingerprint: 'cae5addaab3e' },
    },
    categoryKids: {
      text: 'For Kids',
      zhTW: { text: '小朋友餐', sourceFingerprint: 'c48c979d1601' },
    },
    categoryDesserts: {
      text: 'Desserts',
      zhTW: { text: '甜點', sourceFingerprint: 'd96eb901f9d9' },
    },
    // Part 5: a manager checks the draft.
    review: {
      text: 'A manager checks it\nbefore it goes live',
      zhTW: { text: '管理人員看過，\n才會發布', sourceFingerprint: '20f2a7b12592' },
    },
    draft: {
      text: 'The draft is ready: 23 dishes in 7 categories, with a theme that matches the menu. Publish after you check it.',
      zhTW: { text: '草稿好了：23 道菜、7 個分類，主題也照菜單換好了。確認後再發布。', sourceFingerprint: '4afafb0d15e6' },
    },
    approve: {
      text: 'Looks good. Publish both.',
      zhTW: { text: '看過了，都發布', sourceFingerprint: '85da1f475a4b' },
    },
    published: {
      text: 'Menu and theme published',
      zhTW: { text: '菜單和主題已發布', sourceFingerprint: '9a08d133d2fd' },
    },
    // Part 6: a guest orders.
    guest: {
      text: 'Guests open a link\nand order',
      zhTW: { text: '客人打開連結就能點餐', sourceFingerprint: '4dbb6465b229' },
    },
    // Part 7: the facts of the case.
    made: {
      text: 'The whole system\nwas built by Nibfin',
      zhTW: { text: '整套系統，\n由 Nibfin 做出來', sourceFingerprint: '86b5bf3afe99' },
    },
    client: {
      text: 'A pre-order system for a restaurant',
      zhTW: { text: '幫一家餐廳做的預點餐系統', sourceFingerprint: '1081a0987d1f' },
    },
    factTime: {
      text: '25 hours',
      zhTW: { text: '25 小時', sourceFingerprint: '41fa48f0db14' },
    },
    factTimeDetail: {
      text: 'from an empty repo to finished',
      zhTW: { text: '從空的 repo 到全部完成', sourceFingerprint: 'fa3d47f3f0b9' },
    },
    factIssues: {
      text: '32 Issues',
      zhTW: { text: '32 張 Issue', sourceFingerprint: '38789baa2705' },
    },
    factIssuesDetail: {
      text: 'coded, tested and merged by Nibfin',
      zhTW: { text: 'Nibfin 寫程式、測試、合併', sourceFingerprint: '3f8ddadae94b' },
    },
    people: {
      text: 'People explained the needs, checked the screens and set up accounts',
      zhTW: { text: '人負責說明需求、看畫面、設定帳號', sourceFingerprint: '3169d1553c12' },
    },
    // Part 8: the logo and the website address.
    built: {
      text: 'Built with Nibfin',
      zhTW: { text: '用 Nibfin 打造', sourceFingerprint: '77beef92ad50' },
    },
  },
} as const satisfies MenuShort;

/** The shots of the clay paintings Short, in the order it shows them. Each is a famous painting remade in clay. */
export const UPGRADE_SHOTS = [
  'wave',
  'napoleon',
  'scream',
  'gleaners',
  'marat',
  'adam',
  'supper',
  'dinner',
  'starry-night',
  'mona-lisa',
] as const;

export type UpgradeShot = typeof UPGRADE_SHOTS[number];

/**
 * The clay paintings Short: holes in Node.js are published, the boss rushes, the engineer burns
 * out, and Nibfin takes over the upgrades. Its people, their talk and "day three" are fiction.
 */
export type UpgradeShort = {
  /** Each shot's length in frames, the same in every language and exactly as long as its clip. They add up to 47 seconds. */
  readonly frames: Readonly<Record<UpgradeShot, number>>;
  /** Every word the film shows or speaks, by name. Names such as Node.js have the same words in every language. */
  readonly texts: Readonly<Record<string, ScreenText>>;
  /**
   * What the film speaks, in order. A line names the text whose words it speaks instead of
   * repeating them, because that text is on screen while the line is spoken.
   */
  readonly lines: readonly { readonly id: string; readonly text: string }[];
};

export const upgradeShort = {
  frames: {
    'wave': 120,
    'napoleon': 132,
    'scream': 108,
    'gleaners': 105,
    'marat': 90,
    'adam': 120,
    'supper': 255,
    'dinner': 192,
    'starry-night': 108,
    'mona-lisa': 180,
  },
  texts: {
    'node': {
      text: 'Node.js',
      zhTW: { text: 'Node.js', sourceFingerprint: '1fc0c785332e' },
    },
    'holes': {
      text: '17 security holes',
      zhTW: { text: '17 個漏洞', sourceFingerprint: 'd9058d528879' },
    },
    'severity': {
      text: '4 high severity',
      zhTW: { text: '4 個高風險', sourceFingerprint: '261e54e10f65' },
    },
    'boss-upgrade': {
      text: 'Upgrade it!\nNow!',
      zhTW: { text: '給我升級！！', sourceFingerprint: '50b0680a84b3' },
    },
    'boss-now': {
      text: 'Right now!\nHurry up!',
      zhTW: { text: '現在！！\n馬上！！', sourceFingerprint: 'b0f820a45070' },
    },
    'boss-done': {
      text: 'Is it done\nyet?!',
      zhTW: { text: '到底好了沒！！', sourceFingerprint: '0553e7215dad' },
    },
    'burning': {
      text: 'BURNING OUT',
      zhTW: { text: '爆肝中', sourceFingerprint: 'f488351618fa' },
    },
    'boss-ask': {
      text: 'Is it done yet?',
      zhTW: { text: '好了嗎？', sourceFingerprint: 'c7da3889d18b' },
    },
    'fix-one': {
      text: 'Fix one. Get two.',
      zhTW: { text: '修好一個，冒出兩個', sourceFingerprint: '81e7c298d764' },
    },
    'day-three': {
      text: 'Day three',
      zhTW: { text: '第三天', sourceFingerprint: 'd91e409a86ec' },
    },
    'fish': {
      text: 'Leave it.\nI\'ll do the upgrade!',
      zhTW: { text: '放著，\n交給我來升級！', sourceFingerprint: '8a33977783e4' },
    },
    'issue': {
      text: 'The moment a fix is out,\nan issue opens by itself.',
      zhTW: { text: '官方一發布修正，\n就自動開單。', sourceFingerprint: 'c1f8b99a4000' },
    },
    'step-issue': {
      text: 'Issue',
      zhTW: { text: '開單', sourceFingerprint: '48dc76dfa23a' },
    },
    'step-plan': {
      text: 'Plan',
      zhTW: { text: '拆單', sourceFingerprint: 'fa8ed0bdabdd' },
    },
    'step-code': {
      text: 'Code',
      zhTW: { text: '寫程式', sourceFingerprint: '340f463033e0' },
    },
    'tests': {
      text: 'It upgrades, then\nruns the full tests.',
      zhTW: { text: '自動升級，\n再跑完整測試。', sourceFingerprint: '7c535150391b' },
    },
    'step-review': {
      text: 'Review',
      zhTW: { text: '審查', sourceFingerprint: 'aff0766a5290' },
    },
    'step-test': {
      text: 'Test',
      zhTW: { text: '測試', sourceFingerprint: '532eaabd9574' },
    },
    'fix': {
      text: 'If one fails, it fixes it.\nDone means they pass.',
      zhTW: { text: '沒過就自己修，\n測過才算完成。', sourceFingerprint: '3f185679c9e0' },
    },
    'ask': {
      text: 'It asks you only\nwhen you must decide.',
      zhTW: { text: '真的要你決定，\n才會來問你。', sourceFingerprint: '5d21200b3f85' },
    },
    'boss-again': {
      text: 'Is it done yet?!',
      zhTW: { text: '好了沒？', sourceFingerprint: '0c403ca4ca6b' },
    },
    'engineer-done': {
      text: 'Already done.',
      zhTW: { text: '早就好了。', sourceFingerprint: '28eea6921f47' },
    },
    'coming': {
      text: 'New holes will keep coming.',
      zhTW: { text: '漏洞會一直來。', sourceFingerprint: '1bbbfdab9430' },
    },
    'nibfin': {
      text: 'Leave the upgrades\nto Nibfin.',
      zhTW: { text: '升級，\n就交給 Nibfin。', sourceFingerprint: '79714b2051a6' },
    },
    'address': {
      text: 'nibfin.com',
      zhTW: { text: 'nibfin.com', sourceFingerprint: 'def7351b8a3a' },
    },
  },
  lines: [
    { id: 'boss-upgrade', text: 'boss-upgrade' },
    { id: 'boss-now', text: 'boss-now' },
    { id: 'boss-done', text: 'boss-done' },
    { id: 'boss-ask', text: 'boss-ask' },
    { id: 'fix-one', text: 'fix-one' },
    { id: 'fish', text: 'fish' },
    { id: 'issue', text: 'issue' },
    { id: 'tests', text: 'tests' },
    { id: 'fix', text: 'fix' },
    { id: 'ask', text: 'ask' },
    { id: 'boss-again', text: 'boss-again' },
    { id: 'engineer-done', text: 'engineer-done' },
    { id: 'coming', text: 'coming' },
    { id: 'nibfin', text: 'nibfin' },
  ],
} as const satisfies UpgradeShort;

export type UpgradeTextName = keyof typeof upgradeShort.texts;

export type UpgradeLineId = typeof upgradeShort.lines[number]['id'];

/** The shots of the installation film, in the order it shows them. Each is a famous painting remade in clay. */
export const INSTALL_SHOTS = [
  'liberty',
  'vitruvian',
  'pearl',
  'venus',
  'babel',
  'watch',
  'wedding',
  'oath',
  'calling',
  'train',
  'park',
] as const;

export type InstallShot = typeof INSTALL_SHOTS[number];

/**
 * The installation film: how to install Nibfin, told with eleven famous paintings remade in clay.
 * Its people and their talk are fiction; the steps are those of Nibfin's installation guide.
 */
export type InstallFilm = {
  /** Each shot's length in frames, the same in every language and exactly as long as its clip. They add up to 216 seconds. */
  readonly frames: Readonly<Record<InstallShot, number>>;
  /** Every word the film shows or speaks, by name. Names such as nibfin.com have the same words in every language. */
  readonly texts: Readonly<Record<string, ScreenText>>;
  /** What the film speaks, in order: the line's id, which names its sound file, and the text with its words. */
  readonly lines: readonly { readonly id: string; readonly text: string }[];
};

export const installFilm = {
  frames: {
    liberty: 360,
    vitruvian: 420,
    pearl: 600,
    venus: 540,
    babel: 780,
    watch: 780,
    wedding: 780,
    oath: 540,
    calling: 720,
    train: 480,
    park: 480,
  },
  texts: {
    // The step titles at the top, and the number or mark in front of some of them.
    'step-vitruvian': {
      text: 'The big picture',
      zhTW: { text: '先看全圖', sourceFingerprint: '6a1c7bdd1527' },
    },
    'step-pearl': {
      text: 'Connect Nibfin to Claude',
      zhTW: { text: '把 Nibfin 接上 Claude', sourceFingerprint: 'd0207c0055ed' },
    },
    'mark-pearl': {
      text: '1',
      zhTW: { text: '1', sourceFingerprint: '6b86b273ff34' },
    },
    'step-venus': {
      text: 'Install the Nibfin App',
      zhTW: { text: '安裝 Nibfin App', sourceFingerprint: 'fb7411a6e353' },
    },
    'mark-venus': {
      text: '2',
      zhTW: { text: '2', sourceFingerprint: 'd4735e3a265e' },
    },
    'step-babel': {
      text: 'Prepare the repository',
      zhTW: { text: '準備 repo', sourceFingerprint: 'f00f7cf87176' },
    },
    'mark-babel': {
      text: '3',
      zhTW: { text: '3', sourceFingerprint: '4e07408562be' },
    },
    'step-watch': {
      text: 'Set up a station',
      zhTW: { text: '找一台電腦當工作站', sourceFingerprint: '3c480b934a8b' },
    },
    'mark-watch': {
      text: '4',
      zhTW: { text: '4', sourceFingerprint: '4b227777d4dd' },
    },
    'step-wedding': {
      text: 'Sign in twice',
      zhTW: { text: '再簽兩次名', sourceFingerprint: '5f1f5ffa5ad1' },
    },
    'mark-wedding': {
      text: '4',
      zhTW: { text: '4', sourceFingerprint: '4b227777d4dd' },
    },
    'step-oath': {
      text: 'Only your team opens Issues',
      zhTW: { text: '只讓自己人開單', sourceFingerprint: '7827df0c7169' },
    },
    'mark-oath': {
      text: '5',
      zhTW: { text: '5', sourceFingerprint: 'ef2d127de37b' },
    },
    'step-calling': {
      text: 'Publish the first Issue',
      zhTW: { text: '發第一張單', sourceFingerprint: 'aaa3a18e1bb3' },
    },
    'mark-calling': {
      text: '✓',
      zhTW: { text: '✓', sourceFingerprint: '1dabba21cdad' },
    },
    'step-train': {
      text: 'Nibfin takes over',
      zhTW: { text: '交給尼芬魚', sourceFingerprint: '7d7bfdda71c0' },
    },
    // The labels beside the six hands of the vitruvian shot.
    'hand-claude': {
      text: 'Connect Claude',
      zhTW: { text: '接上 Claude', sourceFingerprint: 'afbabbba4f2d' },
    },
    'hand-app': {
      text: 'Install the App',
      zhTW: { text: '安裝 App', sourceFingerprint: '860a6b447318' },
    },
    'hand-repo': {
      text: 'Prepare the repo',
      zhTW: { text: '準備 repo', sourceFingerprint: 'a795c3f6677d' },
    },
    'hand-station': {
      text: 'Station',
      zhTW: { text: '工作站', sourceFingerprint: '115ccf961065' },
    },
    'hand-team': {
      text: 'Team only',
      zhTW: { text: '只限自己人', sourceFingerprint: 'a3de86644e3c' },
    },
    'hand-issue': {
      text: 'First Issue',
      zhTW: { text: '第一張單', sourceFingerprint: '26f78d506f82' },
    },
    // The spoken lines, which are also their captions.
    'line-boss-automate': {
      text: 'Automate everything!',
      zhTW: { text: '全部自動化！', sourceFingerprint: '3495ea93bee8' },
    },
    'line-s1': {
      text: 'Don\'t panic. Follow the paintings and set up Nibfin.',
      zhTW: { text: '別慌。跟著名畫走，一起安裝 Nibfin。', sourceFingerprint: 'f6d1327a85ea' },
    },
    'line-s2a': {
      text: 'Five steps, then your first Issue.',
      zhTW: { text: '五個步驟，再發第一張單。', sourceFingerprint: '33ae2d06de7a' },
    },
    'line-s2b': {
      text: 'You need a Claude account, a GitHub repository you manage,\nand a computer that stays on.',
      zhTW: { text: '你要有 Claude 帳號、一個你管理的 GitHub repo，\n還有一台不關機的電腦。', sourceFingerprint: 'b6207ac2ca77' },
    },
    'line-s3a': {
      text: 'Open the link in the description and add Nibfin to Claude.',
      zhTW: { text: '打開說明欄的連結，在 Claude 加入 Nibfin。', sourceFingerprint: '9bf234a62700' },
    },
    'line-s3b': {
      text: 'Then tell Claude: Set up Nibfin in, and your repository\'s name.',
      zhTW: { text: '然後把畫面上這句話打給 Claude，加上你的 repo 名稱。', sourceFingerprint: '5dc552af600c' },
    },
    'line-s3c': {
      text: 'When it asks you to sign in, use GitHub.',
      zhTW: { text: '要你登入的時候，用 GitHub 登入。', sourceFingerprint: '74d4cc0bcbce' },
    },
    'line-s4a': {
      text: 'Claude gives you the install link.',
      zhTW: { text: 'Claude 會給你安裝連結。', sourceFingerprint: '4c2a02e2bb84' },
    },
    'line-s4b': {
      text: 'Choose the account, switch from all repositories\nto only the one you want,',
      zhTW: { text: '選帳號，預設是全部 repo，改成只選要用的。', sourceFingerprint: '752326a4ef2c' },
    },
    'line-s4c': {
      text: 'choose Install, then tell Claude to continue.',
      zhTW: { text: '按下安裝，再回來跟 Claude 說繼續。', sourceFingerprint: '59518a0eef7b' },
    },
    'line-s5a': {
      text: 'Claude lists every setting it will change\nand waits for your yes.',
      zhTW: { text: 'Claude 會先列出要改的設定，你同意才動手。', sourceFingerprint: '17f6496cc8f3' },
    },
    'line-s5b': {
      text: 'The preview shows today\'s values. Take a screenshot,\nbecause nothing restores them for you.',
      zhTW: { text: '預覽上有現在的值，先截圖留著，因為之後不會自動還原。', sourceFingerprint: '1842a186707e' },
    },
    'line-s5c': {
      text: 'Also, Nibfin merges once its own review passes.',
      zhTW: { text: '還有，審查通過就會自己合併。', sourceFingerprint: '0fb3371e214c' },
    },
    'line-s5d': {
      text: 'To keep the final say, require one approval\nin the branch ruleset.',
      zhTW: { text: '想親自把關，就在保護規則裡，把核准人數設成 1。', sourceFingerprint: '0f72b8ae61cb' },
    },
    'line-s6a': {
      text: 'The station is the computer that does the work, so it stays on.',
      zhTW: { text: '工作站就是幫你做事的電腦，不能關機。', sourceFingerprint: 'f47fda24f82f' },
    },
    'line-s6b': {
      text: 'Install the GitHub CLI and Podman from the links below,\nand log in with the same GitHub account.',
      zhTW: { text: '先照說明欄的連結，把兩個工具裝好，\n再用同一個 GitHub 帳號登入。', sourceFingerprint: '91889f0faabf' },
    },
    'line-s6c': {
      text: 'Then type these two lines in that computer\'s terminal.',
      zhTW: { text: '然後在這台電腦的終端機，照順序打這兩行。', sourceFingerprint: '92a8ac918622' },
    },
    'line-s7a': {
      text: 'It asks before it installs. Press y.',
      zhTW: { text: '它會先問你要不要安裝，按 y。', sourceFingerprint: '4048d6966805' },
    },
    'line-s7b': {
      text: 'Then sign in twice: first to Claude, then open\nthe GitHub address on screen and enter the code.',
      zhTW: { text: '接著登入兩次：先登入 Claude，\n再打開畫面上的 GitHub 網址，輸入代碼。', sourceFingerprint: '000321c173a2' },
    },
    'line-s7c': {
      text: 'It\'s not a repeat: this one lets this computer work for you.',
      zhTW: { text: '沒有重複，這次是讓這台電腦能替你做事。', sourceFingerprint: '7032acf2007e' },
    },
    'line-fish-duty': {
      text: 'On duty!',
      zhTW: { text: '上工！', sourceFingerprint: 'e9d8152e8b51' },
    },
    'line-stranger': {
      text: 'I\'d like to open one too.',
      zhTW: { text: '我也要開單。', sourceFingerprint: '47b6b6d36831' },
    },
    'line-s8a': {
      text: 'The Issue is what the AI works from.',
      zhTW: { text: '單子寫什麼，AI 就做什麼。', sourceFingerprint: '3caa8a303ba8' },
    },
    'line-s8b': {
      text: 'So in this repository\'s Settings,\nlet only collaborators open Issues.',
      zhTW: { text: '所以打開這個 repo 的設定，把開單的人，改成只限協作者。', sourceFingerprint: '25cfbbc0f92c' },
    },
    'line-s8c': {
      text: 'GitHub has no API for it, so set it yourself.',
      zhTW: { text: 'GitHub 沒有開放代設，這一項要你自己來。', sourceFingerprint: 'b03e531b3876' },
    },
    'line-fish-me': {
      text: 'Me?',
      zhTW: { text: '我？', sourceFingerprint: '0b71d27200d1' },
    },
    'line-s9a': {
      text: 'Back in Claude, type the sentence on screen,\nand add what you want built.',
      zhTW: { text: '回到 Claude，照畫面這句打，後面接上你想做的事。', sourceFingerprint: '4262e5e85e8f' },
    },
    'line-s9b': {
      text: 'Check the plan, then the preview.\nIt is published only after you agree.',
      zhTW: { text: '先看計畫，再看要發布的內容，都同意了才會發出去。', sourceFingerprint: 'd64a59d85db6' },
    },
    'line-s10a': {
      text: 'Now it plans, writes, reviews and merges on its own.',
      zhTW: { text: '接下來它自己想清楚、寫程式、審查、合併。', sourceFingerprint: '49b3d57dc105' },
    },
    'line-s10b': {
      text: 'When it\'s done, the Issue says delivered.',
      zhTW: { text: '做完，單子會標上 delivered。', sourceFingerprint: '8b07de7cdc97' },
    },
    'line-boss-ask': {
      text: 'Is it installed yet?',
      zhTW: { text: '裝好了沒？', sourceFingerprint: '7a2c6d044f42' },
    },
    'line-engineer-done': {
      text: 'Ages ago.',
      zhTW: { text: '早就好了。', sourceFingerprint: 'a8a3da8e1255' },
    },
    'line-s11': {
      text: 'Add Nibfin from Claude. The link is in the description.',
      zhTW: { text: '從 Claude 就能加入 Nibfin。連結在說明欄。', sourceFingerprint: 'f618fc5c14e5' },
    },
    // The strip of the train shot: the real times of the demo Issue.
    'road-note': {
      text: 'Real time (min:sec), sped up',
      zhTW: { text: '實際時間（分:秒），畫面快轉', sourceFingerprint: 'fc9986fd37dd' },
    },
    'road-scope': {
      text: 'scope',
      zhTW: { text: 'scope', sourceFingerprint: '5f161c914988' },
    },
    'road-scope-time': {
      text: '0:00',
      zhTW: { text: '0:00', sourceFingerprint: 'a1810a5d5813' },
    },
    'road-shaped': {
      text: 'shaped',
      zhTW: { text: 'shaped', sourceFingerprint: '0266a143d4d0' },
    },
    'road-shaped-time': {
      text: '1:48',
      zhTW: { text: '1:48', sourceFingerprint: 'e428624f393e' },
    },
    'road-pr': {
      text: 'PR',
      zhTW: { text: 'PR', sourceFingerprint: 'c3972ccd7354' },
    },
    'road-pr-time': {
      text: '3:28',
      zhTW: { text: '3:28', sourceFingerprint: 'd2c2bee58f1c' },
    },
    'road-delivered': {
      text: 'delivered',
      zhTW: { text: 'delivered', sourceFingerprint: '373e0712c83c' },
    },
    'road-delivered-time': {
      text: '4:20',
      zhTW: { text: '4:20', sourceFingerprint: '8801535c6742' },
    },
    // The end card of the park shot.
    'end-name': {
      text: 'Nibfin',
      zhTW: { text: 'Nibfin', sourceFingerprint: '930f91bfbd2d' },
    },
    'end-address': {
      text: 'nibfin.com',
      zhTW: { text: 'nibfin.com', sourceFingerprint: 'def7351b8a3a' },
    },
  },
  lines: [
    { id: 'boss-automate', text: 'line-boss-automate' },
    { id: 's1', text: 'line-s1' },
    { id: 's2a', text: 'line-s2a' },
    { id: 's2b', text: 'line-s2b' },
    { id: 's3a', text: 'line-s3a' },
    { id: 's3b', text: 'line-s3b' },
    { id: 's3c', text: 'line-s3c' },
    { id: 's4a', text: 'line-s4a' },
    { id: 's4b', text: 'line-s4b' },
    { id: 's4c', text: 'line-s4c' },
    { id: 's5a', text: 'line-s5a' },
    { id: 's5b', text: 'line-s5b' },
    { id: 's5c', text: 'line-s5c' },
    { id: 's5d', text: 'line-s5d' },
    { id: 's6a', text: 'line-s6a' },
    { id: 's6b', text: 'line-s6b' },
    { id: 's6c', text: 'line-s6c' },
    { id: 's7a', text: 'line-s7a' },
    { id: 's7b', text: 'line-s7b' },
    { id: 's7c', text: 'line-s7c' },
    { id: 'fish-duty', text: 'line-fish-duty' },
    { id: 'stranger', text: 'line-stranger' },
    { id: 's8a', text: 'line-s8a' },
    { id: 's8b', text: 'line-s8b' },
    { id: 's8c', text: 'line-s8c' },
    { id: 'fish-me', text: 'line-fish-me' },
    { id: 's9a', text: 'line-s9a' },
    { id: 's9b', text: 'line-s9b' },
    { id: 's10a', text: 'line-s10a' },
    { id: 's10b', text: 'line-s10b' },
    { id: 'boss-ask', text: 'line-boss-ask' },
    { id: 'engineer-done', text: 'line-engineer-done' },
    { id: 's11', text: 'line-s11' },
  ],
} as const satisfies InstallFilm;

export type InstallTextName = keyof typeof installFilm.texts;

export type InstallLineId = typeof installFilm.lines[number]['id'];

/** The shots of the sorcerer's apprentice film, in the order it shows them. */
export const APPRENTICE_SHOTS = [
  'order',
  'hat',
  'many',
  'done',
  'fountain',
  'spec',
  'talk',
  'queue',
  'check',
  'ask',
  'dawn',
  'end',
] as const;

export type ApprenticeShot = typeof APPRENTICE_SHOTS[number];

/**
 * The sorcerer's apprentice film: the old tale in clay, about why Nibfin keeps AI from running away.
 * Its people, brooms and talk are fiction; its three answers are what Nibfin does.
 */
export type ApprenticeFilm = {
  /** Each shot's length in frames, the same in every language and exactly as long as its clip. They add up to 110 seconds. */
  readonly frames: Readonly<Record<ApprenticeShot, number>>;
  /** Every word the film shows or speaks, by name. Names such as nibfin.com have the same words in every language. */
  readonly texts: Readonly<Record<string, ScreenText>>;
  /** What the film speaks, in order: the line's id, which names its sound file, and the text with its words. */
  readonly lines: readonly { readonly id: string; readonly text: string }[];
};

export const apprenticeFilm = {
  frames: {
    order: 240,
    hat: 270,
    many: 270,
    done: 240,
    fountain: 240,
    spec: 300,
    talk: 510,
    queue: 240,
    check: 270,
    ask: 270,
    dawn: 270,
    end: 180,
  },
  texts: {
    // The titles at the top left, and the number in the badge of each numbered one. Problem 1 is solved by answer 1, and so on.
    'title-many': {
      text: 'They keep multiplying',
      zhTW: { text: '越叫越多', sourceFingerprint: '6263472d7993' },
    },
    'mark-many': {
      text: '1',
      zhTW: { text: '1', sourceFingerprint: '6b86b273ff34' },
    },
    'title-done': {
      text: 'Not done, but says it is',
      zhTW: { text: '沒做好，也說完成', sourceFingerprint: 'b9f16f9637d5' },
    },
    'mark-done': {
      text: '2',
      zhTW: { text: '2', sourceFingerprint: 'd4735e3a265e' },
    },
    'title-fountain': {
      text: 'Adds things nobody asked for',
      zhTW: { text: '自己亂加東西', sourceFingerprint: '90f031ee6305' },
    },
    'mark-fountain': {
      text: '3',
      zhTW: { text: '3', sourceFingerprint: '4e07408562be' },
    },
    'title-talk': {
      text: 'No spec writing. Just talk.',
      zhTW: { text: '不用會寫規格，用聊的就好', sourceFingerprint: 'c8dcf06dc1a9' },
    },
    'title-queue': {
      text: 'Only a few at a time',
      zhTW: { text: '一次只放幾支', sourceFingerprint: 'ea0000c4ff44' },
    },
    'mark-queue': {
      text: '1',
      zhTW: { text: '1', sourceFingerprint: '6b86b273ff34' },
    },
    'title-check': {
      text: 'Must match the spec',
      zhTW: { text: '照規格查過，才算完成', sourceFingerprint: 'ab122dca25ef' },
    },
    'mark-check': {
      text: '2',
      zhTW: { text: '2', sourceFingerprint: 'd4735e3a265e' },
    },
    'title-ask': {
      text: 'Not in the spec? It asks you',
      zhTW: { text: '規格沒寫，先問你', sourceFingerprint: '030bcf925d84' },
    },
    'mark-ask': {
      text: '3',
      zhTW: { text: '3', sourceFingerprint: '4e07408562be' },
    },
    // The unit after the number of brooms: for one broom, and for any other number.
    'counter-one': {
      text: 'broom',
      zhTW: { text: '支', sourceFingerprint: '100a07d1e436' },
    },
    'counter-many': {
      text: 'brooms',
      zhTW: { text: '支', sourceFingerprint: '863ee783ecf4' },
    },
    // The words on the scroll. Several shots show the same ones.
    'scroll-heading': {
      text: 'Spec',
      zhTW: { text: '規格', sourceFingerprint: '9bdc1337d701' },
    },
    'scroll-tank': {
      text: 'Fill the tank',
      zhTW: { text: '水缸打滿', sourceFingerprint: '2566b069d506' },
    },
    'scroll-sunrise': {
      text: 'Before sunrise',
      zhTW: { text: '天亮以前', sourceFingerprint: 'cd9a8a30e89d' },
    },
    'scroll-half': {
      text: 'Stop at half',
      zhTW: { text: '半缸就停', sourceFingerprint: '88126442eb62' },
    },
    'scroll-fountain': {
      text: 'A fountain?',
      zhTW: { text: '噴水池？', sourceFingerprint: '7b797658645b' },
    },
    // The spoken lines. Each has its own entry, even where the words are the same.
    'line-1b': {
      text: 'Fill it. Before sunrise!',
      zhTW: { text: '天亮以前，打滿！', sourceFingerprint: 'ad4fe23c9453' },
    },
    'line-2d': {
      text: 'Borrowing this. AI, you do it!',
      zhTW: { text: '帽子借一下。AI，你去做！', sourceFingerprint: 'f2c78126089d' },
    },
    'line-2w': {
      text: 'Sure thing!',
      zhTW: { text: '好的！', sourceFingerprint: '25958323046e' },
    },
    'line-3n': {
      text: 'Brooms called more brooms. Nobody set a limit.',
      zhTW: { text: '掃把會叫更多掃把，沒有人說要停。', sourceFingerprint: '30a4dfcfcc33' },
    },
    'line-4w': {
      text: 'Done!',
      zhTW: { text: '完成了！', sourceFingerprint: 'b4e19ee2ae63' },
    },
    'line-4x': {
      text: 'Done!',
      zhTW: { text: '完成了！', sourceFingerprint: 'b4e19ee2ae63' },
    },
    'line-4d': {
      text: 'The tank is still empty!',
      zhTW: { text: '水缸還是空的！', sourceFingerprint: '49ab490b50a4' },
    },
    'line-5w': {
      text: 'I added a fountain!',
      zhTW: { text: '我多蓋了噴水池！', sourceFingerprint: '8a939feb2b79' },
    },
    'line-5d': {
      text: 'Who asked for that?',
      zhTW: { text: '誰叫你蓋的？', sourceFingerprint: '70bbfc73a8f6' },
    },
    'line-6d': {
      text: 'How do I stop it?!',
      zhTW: { text: '怎麼停啊？！', sourceFingerprint: 'dfcc88a7c360' },
    },
    'line-6f': {
      text: 'Stop! Follow the spec.',
      zhTW: { text: '停！照規格來。', sourceFingerprint: '7fcdcfc5869a' },
    },
    'line-6n': {
      text: 'Nibfin keeps AI on the spec.',
      zhTW: { text: 'Nibfin 讓 AI 照規格做。', sourceFingerprint: '582522590459' },
    },
    'line-ta': {
      text: 'A spec? I can\'t write one!',
      zhTW: { text: '規格？我不會寫啊！', sourceFingerprint: 'd5c92220664e' },
    },
    'line-tf': {
      text: 'Just tell me.',
      zhTW: { text: '用聊的就好。', sourceFingerprint: '8b59fb3756c8' },
    },
    'line-tr': {
      text: 'Fill it, before sunrise, and stop at half!',
      zhTW: { text: '打滿，天亮以前，半缸就停！', sourceFingerprint: '4972bb729145' },
    },
    'line-ts': {
      text: 'Full or half? Those two conflict.',
      zhTW: { text: '打滿跟半缸衝突了，選哪個？', sourceFingerprint: '5aae129dc5a1' },
    },
    'line-tt': {
      text: 'Uh... full.',
      zhTW: { text: '那，打滿。', sourceFingerprint: '95a3d6ce333c' },
    },
    'line-tn': {
      text: 'Nibfin spots conflicts and nonsense, and asks you first.',
      zhTW: { text: 'Nibfin 會找出不合理和衝突的地方，先跟你確認。', sourceFingerprint: '445395ce43e1' },
    },
    'line-7n': {
      text: 'Only a few at a time. The rest wait in line.',
      zhTW: { text: '一次只放幾支，其他的排隊。', sourceFingerprint: '2646c27e2047' },
    },
    'line-8w': {
      text: 'Done!',
      zhTW: { text: '完成了！', sourceFingerprint: 'b4e19ee2ae63' },
    },
    'line-8f': {
      text: 'The spec says full. Do it again.',
      zhTW: { text: '規格寫要滿，重做。', sourceFingerprint: '84e911a8484e' },
    },
    'line-8n': {
      text: 'Saying it\'s done isn\'t enough. It\'s checked against the spec.',
      zhTW: { text: '說完成不算，照規格查過才算。', sourceFingerprint: '45b79e7ed932' },
    },
    'line-9w': {
      text: 'It\'s not in the spec. Add it?',
      zhTW: { text: '規格沒寫，要加嗎？', sourceFingerprint: 'e123e89eb9a4' },
    },
    'line-9d': {
      text: 'No.',
      zhTW: { text: '不要。', sourceFingerprint: '38178a20b470' },
    },
    'line-9n': {
      text: 'If it\'s not in the spec, you decide.',
      zhTW: { text: '規格沒寫的，由你決定。', sourceFingerprint: '6e1192ee1160' },
    },
    'line-10b1': {
      text: 'Exactly one?',
      zhTW: { text: '剛好一缸？', sourceFingerprint: '16b0ca59410b' },
    },
    'line-10b2': {
      text: 'Tomorrow, ten.',
      zhTW: { text: '那明天，十缸。', sourceFingerprint: 'd35622ae6bea' },
    },
    'line-11n': {
      text: 'You own the spec. AI does the work.',
      zhTW: { text: '規格你說了算，AI 照著做。', sourceFingerprint: 'ffc8ae8f01af' },
    },
    // The end card. Its title has the words of the last spoken line.
    'end-title': {
      text: 'You own the spec.\nAI does the work.',
      zhTW: { text: '規格你說了算，AI 照著做。', sourceFingerprint: '8df972323882' },
    },
    'end-name': {
      text: 'Nibfin',
      zhTW: { text: 'Nibfin', sourceFingerprint: '930f91bfbd2d' },
    },
    'end-address': {
      text: 'nibfin.com',
      zhTW: { text: 'nibfin.com', sourceFingerprint: 'def7351b8a3a' },
    },
  },
  lines: [
    { id: '1b', text: 'line-1b' },
    { id: '2d', text: 'line-2d' },
    { id: '2w', text: 'line-2w' },
    { id: '3n', text: 'line-3n' },
    { id: '4w', text: 'line-4w' },
    { id: '4x', text: 'line-4x' },
    { id: '4d', text: 'line-4d' },
    { id: '5w', text: 'line-5w' },
    { id: '5d', text: 'line-5d' },
    { id: '6d', text: 'line-6d' },
    { id: '6f', text: 'line-6f' },
    { id: '6n', text: 'line-6n' },
    { id: 'ta', text: 'line-ta' },
    { id: 'tf', text: 'line-tf' },
    { id: 'tr', text: 'line-tr' },
    { id: 'ts', text: 'line-ts' },
    { id: 'tt', text: 'line-tt' },
    { id: 'tn', text: 'line-tn' },
    { id: '7n', text: 'line-7n' },
    { id: '8w', text: 'line-8w' },
    { id: '8f', text: 'line-8f' },
    { id: '8n', text: 'line-8n' },
    { id: '9w', text: 'line-9w' },
    { id: '9d', text: 'line-9d' },
    { id: '9n', text: 'line-9n' },
    { id: '10b1', text: 'line-10b1' },
    { id: '10b2', text: 'line-10b2' },
    { id: '11n', text: 'line-11n' },
  ],
} as const satisfies ApprenticeFilm;

export type ApprenticeTextName = keyof typeof apprenticeFilm.texts;

export type ApprenticeLineId = typeof apprenticeFilm.lines[number]['id'];

/** The menu case Short's sentences in one language, in the order of its parts. */
export const getMenuNarration = (language: Language): SpokenSentence[] =>
  MENU_PARTS.map(part => getSpokenSentence(menuShort.narration[part], language));

/** Every sentence that needs a voice clip in one language: the long film's, then the menu case Short's. */
export const getClipSentences = (language: Language): SpokenSentence[] => [
  ...storyboard.flatMap(scene => getNarration(scene, language)),
  ...getMenuNarration(language),
];
