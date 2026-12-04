import coreCompletion from './core-completion.json' with { type: 'json' };

if (!coreCompletion || Array.isArray(coreCompletion) || typeof coreCompletion !== 'object' || Object.values(coreCompletion).some(value => typeof value !== 'boolean')) {
  throw new Error('data/core-completion.json はCOREのURLとtrue / falseの組み合わせで保存してください。');
}

export const pad = number => String(number).padStart(2, '0');

export const fields = [
  { slug: 'mechanics', name: '力学', en: 'Mechanics', description: '運動・力・エネルギー' },
  { slug: 'waves', name: '波動', en: 'Waves', description: '波の性質・音・光' }
];

const curriculum = [
  ['mechanics', 1, '変位と速度と加速度', [
    { name: '1-1 変位、速度、加速度とは？', publicProblems: 'none' },
    '1-2 v-tグラフ',
    '1-3 等加速度運動',
    '1-4 落体運動',
    '1-5 放物運動',
    '1-6 相対運動'
  ]],
  ['mechanics', 2, '力のつり合い', ['2-1 力とは？', '2-2 力のつり合い', '2-3 作用・反作用の法則', '2-4 力の分解', '2-5 弾性力', '2-6 圧力', '2-7 浮力', '2-8 垂直抗力と摩擦力']],
  ['mechanics', 3, '力のモーメント', ['3-1 力のモーメントとは？', '3-2 力のモーメントの求め方', '3-3 剛体のつり合い', '3-4 重心']],
  ['mechanics', 4, '運動方程式', ['4-1 運動方程式とは？', '4-2 運動方程式の立て方', '4-3 物体の一体化', '4-4 道具を使うときのルール']],
  ['mechanics', 5, '仕事とエネルギー', ['5-1 仕事とは？', '5-2 エネルギーとは？', '5-3 仕事と運動エネルギーの関係', '5-4 力学的エネルギー保存則']],
  ['mechanics', 6, '運動量と力積', ['6-1 運動量と力積', '6-2 運動量保存則', '6-3 反発係数']],
  ['mechanics', 7, '慣性力がはたらく運動', ['7-1 慣性力とは？', '7-2 慣性力がはたらく運動']],
  ['mechanics', 8, '円運動', ['8-1 円運動とは？', '8-2 等速円運動の速度と加速度', '8-3 等速円運動の問題の解きかた', '8-4 遠心力']],
  ['mechanics', 9, '万有引力', ['9-1 ケプラーの法則', '9-2 万有引力の法則', '9-3 万有引力による位置エネルギー']],
  ['mechanics', 10, '単振動', ['10-1 単振動とは？', '10-2 単振動の変位・速度・加速度', '10-3 単振動の運動方程式', '10-4 単振動の力学的エネルギー保存則', '10-5 振り子の単振動（単振り子）']],
  ['waves', 11, '波の性質（その1）', ['11-1 波のイメージ', '11-2 x-tグラフ', '11-3 y-tグラフ', '11-4 振動数と周期', '11-5 波長と波の速さと振動数', '11-6 横波と縦波', '11-7 波の式']],
  ['waves', 12, '波の性質（その2）', ['12-1 重ね合わせの原理', '12-2 自由端反射と固定端反射', '12-3 定在波', '12-4 弦にできる定在波', '12-5 気柱にできる定在波', '12-6 うなり']],
  ['waves', 13, 'ドップラー効果', ['13-1 ドップラー効果とは？', '13-2 音源が動くドップラー効果', '13-3 観測者が動くドップラー効果', '13-4 斜め方向のドップラー効果', '13-5 風が吹いているときのドップラー効果']],
  ['waves', 14, 'レンズ', ['14-1 レンズとは？', '14-2 凸レンズ', '14-3 凹レンズ', '14-4 レンズの公式']],
  ['waves', 15, '光の反射と屈折', ['15-1 ホイヘンスの原理', '15-2 反射の法則', '15-3 屈折の法則', '15-4 全反射', '15-5 光の分散']],
  ['waves', 16, '波の干渉', ['16-1 干渉とは？', '16-2 干渉条件', '16-3 ヤングの実験', '16-4 回折格子', '16-5 光に関する干渉', '16-6 薄膜による干渉', '16-7 ニュートンリング', '16-8 くさび形の干渉']]
];

export const chapters = curriculum.map(([fieldSlug, number, name, coreNames]) => {
  const field = fields.find(candidate => candidate.slug === fieldSlug);
  const url = `${field.slug}/chapter-${pad(number)}/`;
  return {
    name,
    number,
    field,
    url,
    cores: coreNames.map((coreDefinition, index) => {
      const coreNumber = index + 1;
      const metadata = typeof coreDefinition === 'string' ? { name: coreDefinition } : coreDefinition;
      const coreUrl = `${url}core-${pad(coreNumber)}/`;
      // Palette choices override legacy completion flags without rewriting the curriculum.
      const completed = Object.hasOwn(coreCompletion, coreUrl) ? coreCompletion[coreUrl] : metadata.completed === true;
      return { ...metadata, completed, number: coreNumber, url: coreUrl };
    })
  };
});

const coreUrls = new Set(chapters.flatMap(chapter => chapter.cores.map(core => core.url)));
for (const url of Object.keys(coreCompletion)) {
  if (!coreUrls.has(url)) throw new Error(`data/core-completion.json のCORE「${url}」が目次にありません。`);
}
