# Источники и лицензии материалов

Forma — независимый дизайн-концепт. Он не связан с Apple Inc., не спонсируется и не одобрен ею. Все названия продуктов и товарные знаки принадлежат их владельцам.

## Изображения техники

Изображения продуктов взяты с публичных страниц Apple и Apple Store и используются как визуальный материал для некоммерческой демонстрации концепта:

- `apple.com/iphone-18-pro/`, `apple.com/iphone-17/`, `apple.com/iphone/compare/`
- `apple.com/macbook-air/`, `apple.com/macbook-pro/`, `apple.com/mac-studio/`
- `apple.com/apple-watch-ultra-4/`, `apple.com/watch/compare/`
- `apple.com/airpods-pro/`, `apple.com/airpods/compare/`
- страницы покупки `apple.com/shop/buy-iphone/…`, `/shop/buy-mac/…`, `/shop/buy-watch/…`, `/shop/buy-airpods/…`
- Apple Newsroom (изображения анонсов iPhone 18 Pro, Mac Studio, Apple Watch Ultra 4, AirPods)

Что было сделано с исходниками:

- фоны студийных снимков нормализованы до белого, изображения обрезаны и переведены в WebP для карточек коллекции;
- прозрачные рендеры iPhone, MacBook Air, Mac Studio и AirPods подготовлены для hero-сцены и сравнения;
- для Watch Ultra 4 собрана полноэкранная студийная композиция (`bg-watch-natural.webp`, `bg-watch-black.webp`): фон и продукт сведены офлайн, чтобы анимация была плавной и не зависела от WebGL;
- макро-кадры вырезаны из официальных крупных рендеров Apple.

Итоговые файлы лежат в `public/assets/`. Скрипт подготовки — `tools/prepare_assets.py` (для повторной сборки нужны исходники в `$TMPDIR`; готовые оптимизированные файлы уже в репозитории).

Продуктовые изображения и товарные знаки принадлежат Apple Inc. Перед коммерческим использованием или публикацией в качестве официального сайта необходимо получить разрешение правообладателя. Если вы представляете Apple и хотите удалить материал, пожалуйста, откройте issue в репозитории.

## Шрифты

- **Geist Sans / Geist Variable** — Vercel, лицензия SIL Open Font License 1.1.
- Пакет: `@fontsource-variable/geist` (сабсеты `latin` и `cyrillic`, формат WOFF2).
- Файлы: `src/assets/fonts/geist-latin.woff2`, `src/assets/fonts/geist-cyrillic.woff2`.

## Иконки и логотип

Знак Forma и все интерфейсные иконки (стрелки, сердце, сравнение, меню, закрытие, корзина, плюс и т. д.) нарисованы специально для проекта в виде inline SVG в `src/icons.ts` и `public/favicon.svg`. Сторонние иконки не используются.

## Код

Код приложения написан для этого проекта. Из сторонних зависимостей используются только инструменты сборки и тестирования:

- [Vite](https://vite.dev/) — MIT
- [TypeScript](https://www.typescriptlang.org/) — Apache-2.0
- [Puppeteer Core](https://pptr.dev/) — Apache-2.0 (только для локальных QA-скриптов, в бандл не попадает)
