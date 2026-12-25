export type MetricKey =
  | 'price'
  | 'quality'
  | 'assort'
  | 'service'
  | 'rep'
  | 'digital'
  | 'mkt'
  | 'uniq';

export const METRICS: {
  key: MetricKey;
  label: string;
  hint: string;
  short: string;
  action: string;
}[] = [
  {
    key: 'price',
    label: 'Цена',
    short: 'Цена',
    hint: 'Ценовая привлекательность для клиента: 10 — самая выгодная цена при сопоставимом предложении, 1 — заметно дороже сопоставимых вариантов',
    action: 'пересмотр ценовой политики или более ясное ценностное предложение',
  },
  {
    key: 'quality',
    label: 'Качество',
    short: 'Качество',
    hint: 'Субъективная оценка качества предложения',
    action: 'работа над качеством продукта и стабильностью результата',
  },
  {
    key: 'assort',
    label: 'Ассортимент',
    short: 'Ассортимент',
    hint: 'Ширина продуктовой линейки',
    action: 'уточнение или расширение ассортимента',
  },
  {
    key: 'service',
    label: 'Сервис',
    short: 'Сервис',
    hint: 'Удобство обслуживания клиентов',
    action: 'улучшение клиентского сервиса',
  },
  {
    key: 'rep',
    label: 'Репутация',
    short: 'Репутация',
    hint: 'Отзывы и доверие аудитории',
    action: 'работа с отзывами и доверием аудитории',
  },
  {
    key: 'digital',
    label: 'Цифровое присутствие',
    short: 'Цифровое',
    hint: 'Сайт, социальные сети, онлайн-коммуникации',
    action: 'усиление онлайн-коммуникаций',
  },
  {
    key: 'mkt',
    label: 'Маркетинг',
    short: 'Маркетинг',
    hint: 'Продвижение и узнаваемость',
    action: 'развитие продвижения и узнаваемости',
  },
  {
    key: 'uniq',
    label: 'Уникальность',
    short: 'Уникальность',
    hint: 'Отличительные преимущества компании',
    action: 'формулировка и усиление отличительных преимуществ',
  },
];

export const DEFAULT_WEIGHTS: Record<MetricKey, number> = {
  price: 20,
  quality: 20,
  assort: 10,
  service: 15,
  rep: 15,
  digital: 10,
  mkt: 5,
  uniq: 5,
};

export const COLORS = ['#3CC8C4', '#E8B04A', '#8B9CFF', '#FF7A90', '#7FD18B', '#C98BFF'];

export const METRIC_KEYS = METRICS.map((m) => m.key);

export type StudyCompany = {
  name: string;
  scores: Record<MetricKey, number>;
  comments: Partial<Record<MetricKey, string>>;
  sources: Partial<Record<MetricKey, string>>;
};

export type StudyMeta = {
  title: string;
  company: string;
  sector: string;
  city: string;
  description: string;
};

export type StudyState = {
  meta: StudyMeta;
  companies: StudyCompany[];
  weights: Record<MetricKey, number>;
  isDemo: boolean;
};

export function blankStudy(): StudyState {
  return {
    meta: { title: '', company: '', sector: '', city: '', description: '' },
    companies: [makeCompany('')],
    weights: { ...DEFAULT_WEIGHTS },
    isDemo: false,
  };
}

export function makeCompany(name: string, values?: number[]): StudyCompany {
  const scores = {} as Record<MetricKey, number>;
  METRIC_KEYS.forEach((k, i) => {
    scores[k] = values ? values[i] : 5;
  });
  return { name, scores, comments: {}, sources: {} };
}

export function demoStudy(): StudyState {
  return {
    meta: {
      title: 'Baltic Coffee: конкурентный анализ',
      company: 'Baltic Coffee',
      sector: 'Кофейни',
      city: 'Калининград',
      description: 'Вымышленная сеть кофеен. Демонстрационные данные.',
    },
    companies: [
      makeCompany('Baltic Coffee', [7, 8, 6, 8, 7, 5, 4, 7]),
      makeCompany('North Coffee', [6, 7, 9, 6, 8, 8, 7, 5]),
      makeCompany('Urban Beans', [8, 6, 5, 5, 6, 7, 8, 4]),
      makeCompany('Coffee Point', [9, 5, 4, 6, 5, 4, 3, 3]),
    ],
    weights: { ...DEFAULT_WEIGHTS },
    isDemo: true,
  };
}

export type NormalizedWeights = Record<MetricKey, number>;

export function normalizeWeights(w: Record<MetricKey, number>): NormalizedWeights {
  const total = METRIC_KEYS.reduce((acc, k) => acc + Math.max(0, w[k] || 0), 0);
  const out = {} as NormalizedWeights;
  METRIC_KEYS.forEach((k) => {
    out[k] = total ? Math.max(0, w[k] || 0) / total : 1 / 8;
  });
  return out;
}

export function computeIndexes(s: StudyState): number[] {
  const W = normalizeWeights(s.weights);
  return s.companies.map((c) =>
    METRIC_KEYS.reduce((acc, k) => acc + c.scores[k] * W[k], 0)
  );
}

export const THRESHOLD = 1;

export function hasSource(c: StudyCompany, k: MetricKey): boolean {
  const u = c.sources[k];
  return !!u && /^https?:\/\/\S+\.\S+/i.test(u.trim());
}

export type Analysis = {
  weights: NormalizedWeights;
  indexes: number[];
  order: number[];
  rank: number;
  top: MetricKey[];
  low: MetricKey[];
  lead: MetricKey[];
  par: MetricKey[];
  lag: MetricKey[];
  best: Record<
    MetricKey,
    { value: number; name: string; diff: number; status: 'lead' | 'par' | 'lag'; unverified: boolean }
  >;
  confirmedCount: number;
  totalCount: number;
  text: string;
};

function fmt1(v: number): string {
  return v.toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function analyse(s: StudyState): Analysis {
  const W = normalizeWeights(s.weights);
  const indexes = computeIndexes(s);
  const own = s.companies[0];
  const comps = s.companies.slice(1);

  const best = {} as Analysis['best'];
  METRIC_KEYS.forEach((k) => {
    let max = -1;
    let name = 'конкурент';
    comps.forEach((c) => {
      if (c.scores[k] > max) {
        max = c.scores[k];
        name = c.name || 'конкурент';
      }
    });
    const diff = own.scores[k] - max;
    best[k] = {
      value: max,
      name,
      diff,
      status: diff >= THRESHOLD ? 'lead' : diff <= -THRESHOLD ? 'lag' : 'par',
      unverified: !(hasSource(own, k) && comps.some((c) => c.scores[k] === max && hasSource(c, k))),
    };
  });

  const lead = METRIC_KEYS.filter((k) => best[k].status === 'lead');
  const par = METRIC_KEYS.filter((k) => best[k].status === 'par');
  const lag = METRIC_KEYS.filter((k) => best[k].status === 'lag').sort(
    (a, b) => best[a].diff * W[a] - best[b].diff * W[b]
  );

  const sortedByOwn = [...METRIC_KEYS].sort((a, b) => own.scores[b] - own.scores[a]);
  const top = sortedByOwn.slice(0, 3);
  const low = sortedByOwn.slice(-3).reverse();

  const order = indexes.map((v, i) => i).sort((a, b) => indexes[b] - indexes[a]);
  const rank = order.indexOf(0) + 1;
  const name = own.name || 'Компания';
  const n = s.companies.length;

  let confirmed = 0;
  s.companies.forEach((c) =>
    METRIC_KEYS.forEach((k) => {
      if (hasSource(c, k)) confirmed++;
    })
  );
  const total = n * 8;
  const decisive = [...lead, ...lag];
  const unverifiedDecisive = decisive.filter((k) => best[k].unverified).length;

  const gap =
    rank === 1 ? indexes[0] - indexes[order[1]] : indexes[order[0]] - indexes[0];

  const listNames = (ks: MetricKey[]) =>
    ks.map((k) => METRICS.find((m) => m.key === k)!.label.toLowerCase()).join(', ');
  const scoreNames = (ks: MetricKey[]) =>
    ks.map((k) => `${METRICS.find((m) => m.key === k)!.label.toLowerCase()} (${own.scores[k]})`).join(', ');

  const t: string[] = [];
  t.push(
    `По введённым оценкам «${name}» занимает ${rank}-е место из ${n} с индексом ${fmt1(indexes[0])} из 10.`
  );
  if (gap < 0.05) {
    t.push(
      rank === 1
        ? `Индекс практически не отличается от индекса ближайшего конкурента («${s.companies[order[1]].name}»).`
        : `Индекс практически не отличается от индекса лидера («${s.companies[order[0]].name}»).`
    );
  } else if (rank === 1) {
    t.push(`Отрыв от ближайшего конкурента («${s.companies[order[1]].name}») составляет ${fmt1(gap)}.`);
  } else {
    t.push(
      `До лидера («${s.companies[order[0]].name}», ${fmt1(indexes[order[0]])}) не хватает ${fmt1(gap)}.`
    );
  }
  t.push(
    `Наиболее высокие собственные оценки: ${scoreNames(top)}. ` +
      (lead.length
        ? `Преимущество над лучшим конкурентом (от 1 балла) есть по: ${listNames(lead)}.`
        : 'Критериев с преимуществом от 1 балла над лучшим конкурентом нет.') +
      (par.length ? ` Паритет (разница меньше 1 балла): ${listNames(par)}.` : '')
  );
  t.push(`Наиболее низкие собственные оценки: ${scoreNames(low)}.`);
  if (lag.length) {
    const k = lag[0];
    const metric = METRICS.find((m) => m.key === k)!;
    t.push(
      `С учётом весов наибольший вклад в отставание даёт критерий «${metric.label.toLowerCase()}»: «${best[k].name}» оценён выше на ${-best[k].diff}. Возможное направление развития: ${metric.action}.`
    );
  } else {
    t.push(
      'Ни один конкурент не превосходит компанию на 1 балл и более. Стоит проверить, не завышены ли собственные оценки.'
    );
  }
  const pct = Math.round((confirmed / total) * 100);
  t.push(
    `Подтверждено источниками ${confirmed} из ${total} оценок (${pct}%). ` +
      (!confirmed
        ? 'Все выводы основаны на субъективных оценках.'
        : unverifiedDecisive
          ? `${unverifiedDecisive} из ${decisive.length} выводов о преимуществах и отставании опираются на неподтверждённые оценки.`
          : 'Выводы о преимуществах и отставании опираются на подтверждённые оценки.')
  );
  t.push('Это предварительный вывод внутренней сравнительной модели, а не результат исследования рынка.');

  return {
    weights: W,
    indexes,
    order,
    rank,
    top,
    low,
    lead,
    par,
    lag,
    best,
    confirmedCount: confirmed,
    totalCount: total,
    text: t.join(' '),
  };
}

export function studyToCsv(s: StudyState): string {
  const A = analyse(s);
  const q = (v: unknown) => {
    const str = String(v ?? '');
    return /[",\n;]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const W = normalizeWeights(s.weights);
  const header = ['Компания', ...METRICS.map((m) => m.label), 'Индекс'].map(q).join(',');
  const rows = s.companies.map((c, j) =>
    [c.name, ...METRIC_KEYS.map((k) => c.scores[k]), A.indexes[j].toFixed(1)]
      .map(q)
      .join(',')
  );
  const weightsRow = [
    'Вес, %',
    ...METRIC_KEYS.map((k) => String(Math.round(W[k] * 100))),
    '',
  ]
    .map(q)
    .join(',');
  return '\uFEFF' + [header, ...rows, weightsRow].join('\r\n');
}

export function downloadFile(name: string, content: string, mime: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: mime }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
