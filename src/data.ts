export type Category = 'iphone' | 'macbook' | 'mac-studio' | 'watch' | 'airpods';

export const BASE = import.meta.env.BASE_URL;
export const asset = (path: string): string => `${BASE}assets/${path}`;

export interface Finish {
  id: string;
  name: string;
  /** small swatch colour */
  hex: string;
  /** optional image for hero / quick-view previews */
  image?: string;
  /** optional CSS filter to render a dark variant when no separate render exists */
  dark?: boolean;
}

export type SpecKey = 'display' | 'chip' | 'camera' | 'battery' | 'build' | 'weight';
export type Specs = Record<SpecKey, string>;

export const specRows: { key: SpecKey; label: string }[] = [
  { key: 'display', label: 'Дисплей' },
  { key: 'chip', label: 'Чип' },
  { key: 'camera', label: 'Камера и звук' },
  { key: 'battery', label: 'Автономность' },
  { key: 'build', label: 'Корпус' },
  { key: 'weight', label: 'Вес' },
];

export interface Product {
  id: string;
  name: string;
  category: Category;
  categoryLabel: string;
  tagline: string;
  description: string;
  price: string;
  image: string;
  /** columns occupied in the "Все" bento grid: 2 = third, 3 = half, 6 = full */
  span: 2 | 3 | 6;
  /** relative render scale inside a card (MacBook 15 / 16 read slightly bigger) */
  scale?: number;
  finishes: Finish[];
  specs: Specs;
}

export const categories: { id: 'all' | Category; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'iphone', label: 'iPhone' },
  { id: 'macbook', label: 'MacBook' },
  { id: 'mac-studio', label: 'Mac Studio' },
  { id: 'watch', label: 'Watch' },
  { id: 'airpods', label: 'AirPods' },
];

const iphoneFinishes = (prefix: 'pro' | 'promax'): Finish[] => [
  { id: 'burgundy', name: 'Бордовый', hex: '#6d2638', image: asset(`hero/iphone-${prefix}-burgundy.webp`) },
  { id: 'glacier', name: 'Ледниковый голубой', hex: '#b7c7dc', image: asset(`hero/iphone-${prefix}-glacier.webp`) },
  { id: 'silver', name: 'Серебристый', hex: '#dedee0', image: asset(`hero/iphone-${prefix}-silver.webp`) },
  { id: 'black', name: 'Чёрный', hex: '#2a2a2d', image: asset(`hero/iphone-${prefix}-black.webp`) },
];

const macbookFinishes: Finish[] = [
  { id: 'skyblue', name: 'Голубое небо', hex: '#bfd6e8', image: asset('hero/macbook-air-skyblue.webp') },
  { id: 'silver', name: 'Серебристый', hex: '#d9dadc', image: asset('hero/macbook-air-silver.webp') },
  { id: 'starlight', name: 'Сияющая звезда', hex: '#e8ddcc', image: asset('hero/macbook-air-starlight.webp') },
  { id: 'midnight', name: 'Тёмная ночь', hex: '#333744', image: asset('hero/macbook-air-midnight.webp') },
];

export const products: Product[] = [
  {
    id: 'iphone-18-pro',
    name: 'iPhone 18 Pro',
    category: 'iphone',
    categoryLabel: 'iPhone',
    tagline: 'Pro. Ещё дальше.',
    description:
      'Самый цельный iPhone: алюминиевый корпус, камера Pro Fusion с переменной диафрагмой и чип A20 Pro, созданный для нагрузки, а не для компромиссов.',
    price: 'от $1 199',
    image: asset('cards/iphone-18-pro.webp'),
    span: 2,
    finishes: iphoneFinishes('pro'),
    specs: {
      display: '6,3″ Super Retina XDR, ProMotion 120 Гц',
      chip: 'A20 Pro, 6 ядер CPU, 7 ядер GPU',
      camera: '48 Мп Pro Fusion с переменной диафрагмой, 48 Мп сверхширокоугольная, 48 Мп телефото',
      battery: 'До 36 часов видео',
      build: 'Алюминий, Ceramic Shield 2 спереди и сзади',
      weight: '211 г'
    },
  },
  {
    id: 'iphone-18-pro-max',
    name: 'iPhone 18 Pro Max',
    category: 'iphone',
    categoryLabel: 'iPhone',
    tagline: 'Максимум экрана. Максимум выдержки.',
    description:
      'Всё, что умеет iPhone 18 Pro, в самом большом формате: 6,9-дюймовый дисплей и рекордная автономность для долгих дней.',
    price: 'от $1 299',
    image: asset('cards/iphone-18-pro-max.webp'),
    span: 2,
    finishes: iphoneFinishes('promax'),
    specs: {
      display: '6,9″ Super Retina XDR, ProMotion 120 Гц',
      chip: 'A20 Pro, 6 ядер CPU, 7 ядер GPU',
      camera: '48 Мп Pro Fusion с переменной диафрагмой, 48 Мп сверхширокоугольная, 48 Мп телефото',
      battery: 'До 45 часов видео',
      build: 'Алюминий, Ceramic Shield 2 спереди и сзади',
      weight: '249 г'
    },
  },
  {
    id: 'iphone-17',
    name: 'iPhone 17',
    category: 'iphone',
    categoryLabel: 'iPhone',
    tagline: 'Привычное — по-новому.',
    description:
      'Лёгкий, яркий и неожиданно мощный. Двойная камера Fusion, дисплей ProMotion и чип A19 в лаконичном алюминиевом корпусе.',
    price: 'от $799',
    image: asset('cards/iphone-17.webp'),
    span: 2,
    finishes: [
      { id: 'lavender', name: 'Лавандовый', hex: '#cbb9dc', image: asset('hero/iphone-17-lavender.webp') },
      { id: 'mistblue', name: 'Дымчато-голубой', hex: '#b9d3df' },
      { id: 'sage', name: 'Шалфей', hex: '#c5cfba' },
      { id: 'white', name: 'Белый', hex: '#f0f0ee' },
      { id: 'black', name: 'Чёрный', hex: '#2b2b2e' },
    ],
    specs: {
      display: '6,3″ Super Retina XDR, ProMotion 120 Гц',
      chip: 'A19, 6 ядер CPU, 5 ядер GPU',
      camera: '48 Мп Dual Fusion: основная и сверхширокоугольная',
      battery: 'До 30 часов видео',
      build: 'Алюминий, Ceramic Shield 2',
      weight: '177 г'
    },
  },
  {
    id: 'macbook-air-13',
    name: 'MacBook Air 13″',
    category: 'macbook',
    categoryLabel: 'MacBook',
    tagline: 'Лёгкий. Тихий. Неудержимый.',
    description:
      'Тонкий ноутбук без вентилятора, который берёт с собой весь рабочий день. Чип M5, яркий Liquid Retina и до 18 часов автономности.',
    price: 'от $1 099',
    image: asset('cards/macbook-air-13.webp'),
    span: 3,
    finishes: macbookFinishes,
    specs: {
      display: '13,6″ Liquid Retina, 500 нит',
      chip: 'Apple M5, 10 ядер CPU, до 10 ядер GPU',
      camera: '12 Мп Center Stage, четыре динамика с Spatial Audio',
      battery: 'До 18 часов работы',
      build: 'Цельный алюминий, без вентилятора',
      weight: '1,24 кг'
    },
  },
  {
    id: 'macbook-air-15',
    name: 'MacBook Air 15″',
    category: 'macbook',
    categoryLabel: 'MacBook',
    tagline: 'Больше пространства. Та же лёгкость.',
    description:
      'Большой дисплей и просторная звуковая сцена в корпусе, который всё ещё легко помещается в рюкзак. Для работы, учёбы и всего, что между ними.',
    price: 'от $1 299',
    image: asset('cards/macbook-air-15.webp'),
    span: 3,
    scale: 1.07,
    finishes: macbookFinishes,
    specs: {
      display: '15,3″ Liquid Retina, 500 нит',
      chip: 'Apple M5, 10 ядер CPU, до 10 ядер GPU',
      camera: '12 Мп Center Stage, шесть динамиков с Spatial Audio',
      battery: 'До 18 часов работы',
      build: 'Цельный алюминий, без вентилятора',
      weight: '1,51 кг'
    },
  },
  {
    id: 'macbook-pro-14',
    name: 'MacBook Pro 14″',
    category: 'macbook',
    categoryLabel: 'MacBook',
    tagline: 'Для тех, кто создаёт.',
    description:
      'Liquid Retina XDR, титановая тишина под нагрузкой и чип M5, которого хватает на самые смелые проекты.',
    price: 'от $1 699',
    image: asset('cards/macbook-pro-14.webp'),
    span: 2,
    finishes: [
      { id: 'spaceblack', name: 'Космический чёрный', hex: '#2b2c30' },
      { id: 'silver', name: 'Серебристый', hex: '#d4d5d8' },
    ],
    specs: {
      display: '14,2″ Liquid Retina XDR, ProMotion 120 Гц',
      chip: 'Apple M5, 10 ядер CPU, 10 ядер GPU',
      camera: '12 Мп Center Stage, шесть динамиков',
      battery: 'До 24 часов видео',
      build: 'Алюминий, активное охлаждение',
      weight: '1,55 кг'
    },
  },
  {
    id: 'macbook-pro-16',
    name: 'MacBook Pro 16″',
    category: 'macbook',
    categoryLabel: 'MacBook',
    tagline: 'Максимум мощности. Максимум кадра.',
    description:
      'Самая большая мобильная студия Apple: 16,2-дюймовый XDR-дисплей, чипы M5 Pro и M5 Max и звук, которому тесно в ноутбуке.',
    price: 'от $2 499',
    image: asset('cards/macbook-pro-16.webp'),
    span: 2,
    scale: 1.07,
    finishes: [
      { id: 'spaceblack', name: 'Космический чёрный', hex: '#2b2c30' },
      { id: 'silver', name: 'Серебристый', hex: '#d4d5d8' },
    ],
    specs: {
      display: '16,2″ Liquid Retina XDR, ProMotion 120 Гц',
      chip: 'Apple M5 Pro или M5 Max',
      camera: '12 Мп Center Stage, шесть динамиков с Spatial Audio',
      battery: 'До 24 часов видео',
      build: 'Алюминий, активное охлаждение',
      weight: '2,14 кг'
    },
  },
  {
    id: 'mac-studio',
    name: 'Mac Studio',
    category: 'mac-studio',
    categoryLabel: 'Mac Studio',
    tagline: 'Компактный корпус. Невероятная мощь.',
    description:
      'Настольная станция для самых тяжёлых задач: M5 Max и M5 Ultra, до 512 ГБ объединённой памяти и Thunderbolt 5 в алюминиевом кубе, который почти не занимает места.',
    price: 'от $1 999',
    image: asset('cards/mac-studio.webp'),
    span: 2,
    finishes: [
      { id: 'silver', name: 'Серебристый', hex: '#d5d6d8', image: asset('hero/mac-studio-top.webp') },
      { id: 'graphite', name: 'Тёмный графит', hex: '#3a3b40', dark: true },
    ],
    specs: {
      display: 'До четырёх Studio Display XDR 6K',
      chip: 'Apple M5 Max или M5 Ultra',
      camera: 'HDMI, 10Gb Ethernet, SDXC, четыре Thunderbolt 5',
      battery: 'Питание от сети, двойной вентилятор',
      build: 'Цельный алюминий',
      weight: '2,74–3,64 кг'
    },
  },
  {
    id: 'apple-watch-series-12',
    name: 'Apple Watch Series 12',
    category: 'watch',
    categoryLabel: 'Watch',
    tagline: 'Здоровье в ритме дня.',
    description:
      'Тонкий корпус, яркий дисплей и расширенный контроль самочувствия. Часы, которые помогают вовремя заметить важное и успеть больше.',
    price: 'от $399',
    image: asset('cards/apple-watch-series-12.webp'),
    span: 2,
    finishes: [
      { id: 'black', name: 'Чёрный', hex: '#2d2e31' },
      { id: 'darkbronze', name: 'Тёмная бронза', hex: '#85775a' },
      { id: 'pearl', name: 'Жемчужный', hex: '#ecebe4' },
    ],
    specs: {
      display: 'Always-On Retina, до 3000 нит',
      chip: 'S11 SiP',
      camera: 'Пульс, ЭКГ, кислород в крови, температура кожи, сон',
      battery: 'До 24 часов, быстрая зарядка',
      build: 'Алюминий, титан или керамика',
      weight: 'от 30 г'
    },
  },
  {
    id: 'apple-watch-ultra-4',
    name: 'Apple Watch Ultra 4',
    category: 'watch',
    categoryLabel: 'Watch',
    tagline: 'Создан для предельных дистанций.',
    description:
      'Титановый корпус 49 мм, самый яркий дисплей Apple Watch и автономность, которой хватит на длинную гонку, поход и всё, что вы придумаете дальше.',
    price: 'от $799',
    image: asset('cards/apple-watch-ultra-4.webp'),
    span: 2,
    finishes: [
      { id: 'natural', name: 'Натуральный титан', hex: '#c7c1b4' },
      { id: 'black', name: 'Чёрный титан', hex: '#3a3b3d' },
    ],
    specs: {
      display: '49 мм Always-On Retina, до 3000 нит',
      chip: 'S11 SiP',
      camera: 'Двойной диапазон GPS, ЭКГ, глубиномер, температура воды',
      battery: 'До 50 часов, до 45 часов тренировок на улице',
      build: 'Титан 49 мм, кнопка Action, Digital Crown',
      weight: '61,6 г'
    },
  },
  {
    id: 'apple-watch-se-3',
    name: 'Apple Watch SE 3',
    category: 'watch',
    categoryLabel: 'Watch',
    tagline: 'Всё главное. Проще некуда.',
    description:
      'Основные функции здоровья и связи в лёгком алюминиевом корпусе. Простой способ начать носить Apple Watch каждый день.',
    price: 'от $249',
    image: asset('cards/apple-watch-se-3.webp'),
    span: 2,
    finishes: [
      { id: 'midnight', name: 'Полночь', hex: '#2c2d33' },
      { id: 'starlight', name: 'Сияющая звезда', hex: '#e7dccb' },
    ],
    specs: {
      display: 'Retina, Always-On, 40 или 44 мм',
      chip: 'S10 SiP',
      camera: 'Пульс, сон, тренировки, обнаружение падений и ДТП',
      battery: 'До 18 часов, быстрая зарядка',
      build: 'Алюминий',
      weight: 'от 26,3 г'
    },
  },
  {
    id: 'airpods-pro-3',
    name: 'AirPods Pro 3',
    category: 'airpods',
    categoryLabel: 'AirPods',
    tagline: 'Тишина, которую слышно.',
    description:
      'Адаптивное шумоподавление, измерение пульса и звук, который обволакивает. В кейсе с MagSafe и USB-C — запас на весь день.',
    price: 'от $249',
    image: asset('cards/airpods-pro-3.webp'),
    span: 3,
    finishes: [{ id: 'white', name: 'Белый', hex: '#f2f2f2' }],
    specs: {
      display: '—',
      chip: 'Apple H3',
      camera: 'Адаптивное шумоподавление, прозрачность, Spatial Audio, измерение пульса',
      battery: 'До 8 часов с шумоподавлением, до 24 часов с кейсом',
      build: 'IP57 — пыль, пот и вода',
      weight: 'Кейс MagSafe с USB-C, динамиком и поиском'
    },
  },
  {
    id: 'airpods-5',
    name: 'AirPods 5',
    category: 'airpods',
    categoryLabel: 'AirPods',
    tagline: 'Любимый звук. Новая форма.',
    description:
      'Переработанная акустика, удобная посадка и компактный кейс. Наушники, которые незаметно становятся частью дня.',
    price: 'от $129',
    image: asset('cards/airpods-5.webp'),
    span: 3,
    finishes: [{ id: 'white', name: 'Белый', hex: '#f2f2f2' }],
    specs: {
      display: '—',
      chip: 'Apple H3',
      camera: 'Пространственное аудио, адаптивный эквалайзер, управление касаниями',
      battery: 'До 8 часов, до 30 часов с кейсом',
      build: 'IP54 — пыль, пот и вода',
      weight: 'Компактный зарядный кейс с USB-C'
    },
  },
];

export const productById = (id: string): Product | undefined => products.find((p) => p.id === id);

/* ------------------------------------------------------------------ hero */

export interface HeroSlide {
  productId: string;
  lines: [string, string];
  tagline: string;
  /** css theme: base + two glows + button glow */
  theme: { base: string; glowA: string; glowB: string; accent: string };
  /** hero art variant: how the stage is composed */
  art: 'iphone' | 'macbook' | 'studio' | 'watch' | 'airpods';
  finishes: Finish[];
}

export const heroSlides: HeroSlide[] = [
  {
    productId: 'iphone-18-pro',
    lines: ['iPhone', '18 Pro'],
    tagline: 'Pro. Ещё дальше.',
    theme: { base: '#0c060a', glowA: '#5b1d2e', glowB: '#2a0d18', accent: '#8d3550' },
    art: 'iphone',
    finishes: iphoneFinishes('pro'),
  },
  {
    productId: 'macbook-air-15',
    lines: ['MacBook', 'Air 15″'],
    tagline: 'Больше пространства. Та же лёгкость.',
    theme: { base: '#121216', glowA: '#30323b', glowB: '#162433', accent: '#7fb4e0' },
    art: 'macbook',
    finishes: macbookFinishes,
  },
  {
    productId: 'mac-studio',
    lines: ['Mac', 'Studio'],
    tagline: 'Компактный корпус. Невероятная мощь.',
    theme: { base: '#121214', glowA: '#34343a', glowB: '#1c1c21', accent: '#c7c9ce' },
    art: 'studio',
    finishes: [
      { id: 'silver', name: 'Серебристый', hex: '#d5d6d8' },
      { id: 'graphite', name: 'Тёмный графит', hex: '#3a3b40', dark: true },
    ],
  },
  {
    productId: 'apple-watch-ultra-4',
    lines: ['Watch', 'Ultra 4'],
    tagline: 'Создан для предельных дистанций.',
    theme: { base: '#121011', glowA: '#4a2a1f', glowB: '#26150f', accent: '#ff6a2b' },
    art: 'watch',
    finishes: [
      { id: 'natural', name: 'Натуральный титан', hex: '#c7c1b4' },
      { id: 'black', name: 'Чёрный титан', hex: '#3a3b3d' },
    ],
  },
  {
    productId: 'airpods-pro-3',
    lines: ['AirPods', 'Pro 3'],
    tagline: 'Тишина, которую слышно.',
    theme: { base: '#141316', glowA: '#36343a', glowB: '#1e1d22', accent: '#d9d9df' },
    art: 'airpods',
    finishes: [{ id: 'white', name: 'Белый', hex: '#f2f2f2', image: asset('hero/airpods-pro-3.webp') }],
  },
];

export const macroTiles: { productId: string; image: string; alt: string; caption: string; meta: string; pos?: string }[] = [
  {
    productId: 'iphone-18-pro',
    image: asset('macro/iphone.webp'),
    alt: 'Камера iPhone 18 Pro крупным планом',
    caption: 'iPhone 18 Pro',
    meta: 'Камера Pro Fusion',
    pos: '60% 45%',
  },
  {
    productId: 'apple-watch-ultra-4',
    image: asset('macro/watch.webp'),
    alt: 'Титановый корпус и Digital Crown Apple Watch Ultra 4 крупным планом',
    caption: 'Watch Ultra 4',
    meta: 'Титан 49 мм',
    pos: '55% 50%',
  },
  {
    productId: 'macbook-air-15',
    image: asset('macro/macbook.webp'),
    alt: 'Клавиатура MacBook Air 15 дюймов крупным планом',
    caption: 'MacBook Air 15″',
    meta: 'Магия прикосновения',
    pos: '50% 45%',
  },
];
