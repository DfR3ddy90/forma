import './styles.css';
import {
  asset,
  categories,
  heroSlides,
  macroTiles,
  productById,
  products,
  specRows,
  type Category,
  type Finish,
  type HeroSlide,
  type Product,
} from './data';
import { icons, logoMark } from './icons';

/* ------------------------------------------------------------------ utils */

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T =>
  root.querySelector(sel) as T;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T[] =>
  Array.from(root.querySelectorAll(sel));

const esc = (value: string): string =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const pad2 = (n: number): string => String(n).padStart(2, '0');

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let reduceMotion = prefersReduced.matches;

const FAV_KEY = 'forma:favorites:v1';
const CMP_KEY = 'forma:compare:v1';
const DEFAULT_COMPARE = ['iphone-18-pro', 'iphone-18-pro-max', 'iphone-17'];

function readStoredIds(key: string): string[] | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter((x): x is string => typeof x === 'string' && Boolean(productById(x)));
  } catch {
    return null;
  }
}

function storeIds(key: string, ids: Iterable<string>): void {
  try {
    localStorage.setItem(key, JSON.stringify([...ids]));
  } catch {
    /* private mode / storage disabled — state still works for this visit */
  }
}

const loadFavorites = (): Set<string> => new Set(readStoredIds(FAV_KEY) ?? []);
const loadCompare = (): string[] => {
  const stored = readStoredIds(CMP_KEY) ?? [];
  return [...new Set(stored)].slice(0, 3);
};

let favorites = loadFavorites();
let compareIds = loadCompare();
let compareTouched = readStoredIds(CMP_KEY) !== null;
let quickProductId: string | null = null;
let quickFinishId: string | null = null;

/* ------------------------------------------------------------------ shell */

const app = $('#app');

app.innerHTML = `
<a class="skip-link" href="#collection">Перейти к коллекции</a>
<h1 class="sr-only">Forma — независимая дизайн-выставка техники Apple</h1>

<header class="site-header" id="site-header">
  <div class="header-inner">
    <a class="brand" href="#top" aria-label="Forma — на главную" data-goto-top>
      ${logoMark()}<span class="brand-word">Forma</span>
    </a>
    <nav class="main-nav" aria-label="Основная навигация">
      ${(['iphone', 'macbook', 'mac-studio', 'watch', 'airpods'] as Category[])
        .map((c) => {
          const label = categories.find((x) => x.id === c)!.label;
          return `<button type="button" class="nav-link" data-goto-category="${c}">${label}</button>`;
        })
        .join('')}
    </nav>
    <div class="header-actions">
      <button type="button" class="icon-btn" id="open-compare" data-open-compare aria-label="Сравнить устройства">
        ${icons.compare}<span class="badge" id="compare-badge" hidden></span>
      </button>
      <button type="button" class="icon-btn" id="open-favorites" data-open-favorites aria-label="Избранное">
        ${icons.heart}<span class="badge" id="favorites-badge" hidden></span>
      </button>
      <button type="button" class="icon-btn" id="open-menu" data-open-menu aria-label="Открыть меню" aria-haspopup="dialog">
        ${icons.menu}
      </button>
    </div>
  </div>
</header>

<main>
  ${renderHero()}
  ${renderMacro()}
  ${renderCollection()}
  ${renderSide()}
</main>

<footer class="site-footer">
  <div class="container footer-inner">
    <a class="brand brand--footer" href="#top" aria-label="Forma — наверх" data-goto-top>
      ${logoMark()}<span class="brand-word">Forma</span>
    </a>
    <p class="footer-note">Независимая дизайн-выставка. Apple и названия её продуктов являются товарными знаками Apple Inc. Forma не связана с Apple и не одобрена ею.</p>
    <nav class="footer-links" aria-label="Навигация в подвале">
      <button type="button" class="footer-link" data-goto-collection>Коллекция</button>
      <button type="button" class="footer-link" data-open-compare>Сравнить</button>
    </nav>
  </div>
</footer>

<dialog class="modal modal--quick" id="quick-dialog" aria-labelledby="quick-title"></dialog>
<dialog class="modal modal--compare" id="compare-dialog" aria-labelledby="compare-title"></dialog>
<dialog class="modal modal--fav" id="favorites-dialog" aria-labelledby="favorites-title"></dialog>
<dialog class="modal modal--menu" id="menu-dialog" aria-labelledby="menu-title"></dialog>

<div class="toast" id="toast" role="status" aria-live="polite"></div>
`;

/* ------------------------------------------------------------------ hero */

function renderHeroArt(slide: HeroSlide, index: number): string {
  const first = slide.finishes[0]!;
  const eager = index === 0;
  const imgLoading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  switch (slide.art) {
    case 'iphone':
      return `
      <div class="art art--iphone">
        <span class="art-halo" aria-hidden="true"></span>
        <span class="art-floor" aria-hidden="true"></span>
        <img class="art-img art-iphone-pair" data-art-main src="${first.image}" alt="" width="880" height="1040" ${imgLoading} decoding="async">
      </div>`;
    case 'macbook':
      return `
      <div class="art art--macbook" data-macbook-art>
        <span class="art-halo" aria-hidden="true"></span>
        <span class="art-floor" aria-hidden="true"></span>
        <img class="art-img art-mba" data-art-main src="${asset('hero/macbook-air-side.webp')}" alt="" width="1900" height="909" ${imgLoading} decoding="async">
      </div>`;
    case 'studio':
      return `
      <div class="art art--studio">
        <span class="art-halo" aria-hidden="true"></span>
        <span class="art-floor" aria-hidden="true"></span>
        <img class="art-img art-studio-front" src="${asset('hero/mac-studio-front.webp')}" alt="" width="1000" height="490" loading="lazy" decoding="async">
        <img class="art-img art-studio-top" src="${asset('hero/mac-studio-top.webp')}" alt="" width="740" height="770" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      </div>`;
    case 'watch':
      return `
      <img class="hero-bg hero-bg--natural ${first.id === 'natural' ? 'is-on' : ''}" data-watch-bg="natural" src="${asset('hero/bg-watch-natural.webp')}" alt="" width="1920" height="1080" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      <img class="hero-bg hero-bg--black ${first.id === 'black' ? 'is-on' : ''}" data-watch-bg="black" src="${asset('hero/bg-watch-black.webp')}" alt="" width="1920" height="1080" loading="lazy" decoding="async">`;
    case 'airpods':
      return `
      <div class="art art--airpods">
        <span class="art-halo" aria-hidden="true"></span>
        <span class="art-floor" aria-hidden="true"></span>
        <img class="art-img art-airpods" data-art-main src="${first.image ?? asset('hero/airpods-pro-3.webp')}" alt="" width="1000" height="870" loading="lazy" decoding="async">
      </div>`;
  }
}

function renderHero(): string {
  const slides = heroSlides
    .map((slide, i) => {
      const product = productById(slide.productId)!;
      const swatches =
        slide.finishes.length > 1
          ? `<div class="hero-swatches" role="group" aria-label="Цвет: ${esc(product.name)}">
              ${slide.finishes
                .map(
                  (f, k) => `<button type="button" class="swatch ${k === 0 ? 'is-active' : ''}" style="--sw:${f.hex}" data-slide="${i}" data-finish="${f.id}" aria-label="${esc(f.name)}" aria-pressed="${k === 0}"><span></span></button>`,
                )
                .join('')}
            </div>`
          : '';
      return `
      <article class="hero-slide hero-slide--${slide.art} ${i === 0 ? 'is-active' : ''}" data-slide-index="${i}" data-art="${slide.art}" style="--bg:${slide.theme.base};--glow-a:${slide.theme.glowA};--glow-b:${slide.theme.glowB};--accent:${slide.theme.accent}" aria-roledescription="слайд" aria-label="${i + 1} из ${heroSlides.length}: ${esc(product.name)}" ${i === 0 ? '' : 'aria-hidden="true" inert'}>
        <div class="hero-inner">
          <div class="hero-copy">
            <h2 class="hero-title">
              <span class="line"><span>${esc(slide.lines[0])}</span></span>
              <span class="line"><span>${esc(slide.lines[1])}</span></span>
            </h2>
            <p class="hero-tagline">${esc(slide.tagline)}</p>
            ${swatches}
          </div>
          ${renderHeroArt(slide, i)}
        </div>
      </article>`;
    })
    .join('');

  return `
  <section class="hero" id="top" aria-roledescription="карусель" aria-label="Избранные продукты Forma" tabindex="-1">
    <div class="hero-track" id="hero-track">
      ${slides}
    </div>
    <div class="hero-ui">
      <div class="hero-arrows">
        <button type="button" class="round-btn round-btn--dark" data-hero-prev aria-label="Предыдущий продукт">${icons.chevronLeft}</button>
        <button type="button" class="round-btn round-btn--dark" data-hero-next aria-label="Следующий продукт">${icons.chevronRight}</button>
      </div>
      <div class="hero-status" aria-hidden="true">
        <span class="hero-count" id="hero-count">01</span>
        <span class="hero-bars" id="hero-bars">${heroSlides.map(() => '<i><span></span></i>').join('')}</span>
        <span class="hero-total">${pad2(heroSlides.length)}</span>
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ macro */

function renderMacro(): string {
  return `
  <section class="macro" aria-label="Детали крупным планом">
    ${macroTiles
      .map(
        (tile, i) => `
      <button type="button" class="macro-tile reveal" data-open-product="${tile.productId}" style="--i:${i}" aria-label="Открыть ${esc(tile.caption)} — ${esc(tile.meta)}">
        <img class="macro-img" src="${tile.image}" alt="${esc(tile.alt)}" loading="lazy" decoding="async" style="object-position:${tile.pos ?? '50% 50%'}">
        <span class="macro-shade" aria-hidden="true"></span>
        <span class="macro-caption"><span class="macro-name">${esc(tile.caption)}</span><span class="macro-meta">${esc(tile.meta)}</span></span>
        <span class="macro-go" aria-hidden="true">${icons.arrowUpRight}</span>
      </button>`,
      )
      .join('')}
  </section>`;
}

/* ------------------------------------------------------------------ collection */

function renderCollection(): string {
  return `
  <section class="collection" id="collection" aria-labelledby="collection-title">
    <div class="container">
      <header class="collection-head reveal">
        <h2 class="section-title" id="collection-title">Коллекция</h2>
        <div class="filters" role="group" aria-label="Фильтр коллекции">
          ${categories
            .map(
              (c) =>
                `<button type="button" class="filter-chip ${c.id === 'all' ? 'is-active' : ''}" data-filter="${c.id}" aria-pressed="${c.id === 'all'}">${esc(c.label)}</button>`,
            )
            .join('')}
        </div>
      </header>
      <div class="product-grid" id="product-grid" aria-live="polite">
        ${products.map((p, i) => renderCard(p, i)).join('')}
      </div>
    </div>
  </section>`;
}

function renderCard(p: Product, index: number): string {
  const fav = favorites.has(p.id);
  return `
  <article class="product-card reveal ${fav ? 'is-fav' : ''}" data-id="${p.id}" data-category="${p.category}" data-span="${p.span}" data-span-all="${p.span}" style="--i:${index}">
    <button type="button" class="card-hit" data-open-product="${p.id}" aria-label="Открыть ${esc(p.name)}">
      <span class="card-media">
        <img class="card-img" src="${p.image}" alt="" loading="lazy" decoding="async" width="900" height="720" ${p.scale ? `style="--scale:${p.scale}"` : ''}>
      </span>
      <span class="card-meta">
        <span class="card-name">${esc(p.name)}</span>
        <span class="card-arrow" aria-hidden="true">${icons.arrowUpRight}</span>
      </span>
    </button>
    <button type="button" class="fav-btn" data-fav="${p.id}" aria-pressed="${fav}" aria-label="${fav ? `Убрать ${esc(p.name)} из избранного` : `Добавить ${esc(p.name)} в избранное`}">
      ${fav ? icons.heartFilled : icons.heart}
    </button>
  </article>`;
}

/* ------------------------------------------------------------------ side-by-side */

function renderSide(): string {
  return `
  <section class="side" aria-labelledby="side-title">
    <div class="side-glow" aria-hidden="true"></div>
    <h2 class="side-heading" id="side-title">
      <button type="button" class="side-cta" data-open-compare aria-label="Открыть сравнение устройств">
        <span>Бок о бок</span>
        <span class="side-arrow" aria-hidden="true">${icons.arrowUpRight}</span>
      </button>
    </h2>
    <div class="side-stage" aria-hidden="true">
      <img class="side-phone side-phone--left" src="${asset('side/iphone-silver.webp')}" alt="" width="520" height="1102" loading="lazy" decoding="async">
      <img class="side-phone side-phone--center" src="${asset('side/iphone-burgundy.webp')}" alt="" width="520" height="1102" loading="lazy" decoding="async">
      <img class="side-phone side-phone--right" src="${asset('side/iphone-glacier.webp')}" alt="" width="520" height="1102" loading="lazy" decoding="async">
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ dialogs */

const quickDialog = $<HTMLDialogElement>('#quick-dialog');
const compareDialog = $<HTMLDialogElement>('#compare-dialog');
const favoritesDialog = $<HTMLDialogElement>('#favorites-dialog');
const menuDialog = $<HTMLDialogElement>('#menu-dialog');
const toastEl = $('#toast');
let toastTimer = 0;

function toast(message: string): void {
  const openDialogs = $$<HTMLDialogElement>('dialog[open]');
  const host = openDialogs[openDialogs.length - 1] ?? document.body;
  if (toastEl.parentElement !== host) host.appendChild(toastEl);
  toastEl.textContent = message;
  toastEl.classList.add('is-on');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('is-on'), 2600);
}

function anyDialogOpen(): boolean {
  return Boolean(document.querySelector('dialog[open]'));
}

function lockScroll(locked: boolean): void {
  document.documentElement.classList.toggle('is-locked', locked);
}

function openDialog(dialog: HTMLDialogElement, focusSelector?: string): void {
  $$<HTMLDialogElement>('dialog[open]').forEach((d) => {
    if (d !== dialog) d.close();
  });
  if (!dialog.open) dialog.showModal();
  lockScroll(true);
  const target = (focusSelector ? $(focusSelector, dialog) : $<HTMLElement>('[data-autofocus]', dialog)) ?? $<HTMLElement>('.modal-close', dialog);
  target?.focus({ preventScroll: true });
}

$$<HTMLDialogElement>('dialog').forEach((dialog) => {
  dialog.addEventListener('close', () => {
    if (!anyDialogOpen()) lockScroll(false);
    if (dialog === quickDialog) quickProductId = null;
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});

function closeDialog(dialog: HTMLDialogElement): void {
  if (dialog.open) dialog.close();
}

/* ------------------------------------------------------------------ quick view */

function quickMarkup(p: Product, finish: Finish): string {
  const isFav = favorites.has(p.id);
  const inCompare = compareIds.includes(p.id);
  const image = finish.image ?? p.image;
  return `
  <div class="quick">
    <button type="button" class="modal-close quick-close" data-close-dialog data-autofocus aria-label="Закрыть">${icons.close}</button>
    <div class="quick-gallery">
      <p class="eyebrow">${esc(p.categoryLabel)}</p>
      <div class="quick-stage">
        <img class="quick-img ${finish.dark ? 'is-dark' : ''}" src="${image}" alt="${esc(p.name)}${p.finishes.length > 1 ? `, ${esc(finish.name)}` : ''}" width="880" height="760" decoding="async">
      </div>
      ${
        p.finishes.length > 1
          ? `<div class="quick-finishes">
              <div class="quick-swatches" role="group" aria-label="Цвет: ${esc(p.name)}">
                ${p.finishes
                  .map(
                    (f) =>
                      `<button type="button" class="swatch ${f.id === finish.id ? 'is-active' : ''}" style="--sw:${f.hex}" data-quick-finish="${f.id}" aria-label="${esc(f.name)}" aria-pressed="${f.id === finish.id}"><span></span></button>`,
                  )
                  .join('')}
              </div>
              <span class="quick-finish-name">${esc(finish.name)}</span>
            </div>`
          : ''
      }
    </div>
    <div class="quick-info">
      <p class="quick-price">${esc(p.price)}</p>
      <h2 class="quick-title" id="quick-title">${esc(p.name)}</h2>
      <p class="quick-tagline">${esc(p.tagline)}</p>
      <p class="quick-desc">${esc(p.description)}</p>
      <dl class="quick-specs">
        ${specRows
          .filter((row) => p.specs[row.key] !== '—')
          .map(
            (row) => `<div class="quick-spec"><dt>${row.label}</dt><dd>${esc(p.specs[row.key])}</dd></div>`,
          )
          .join('')}
      </dl>
      <div class="quick-actions">
        <button type="button" class="btn btn--dark" data-quick-compare="${p.id}">
          ${inCompare ? icons.check : icons.compare}<span>${inCompare ? 'В сравнении' : 'Сравнить'}</span>
        </button>
        <button type="button" class="btn btn--ghost ${isFav ? 'is-active' : ''}" data-quick-fav="${p.id}" aria-pressed="${isFav}">
          ${isFav ? icons.heartFilled : icons.heart}<span>${isFav ? 'В избранном' : 'Сохранить'}</span>
        </button>
      </div>
    </div>
  </div>`;
}

function focusInside(dialog: HTMLDialogElement, preferred?: string): void {
  const target = (preferred ? $<HTMLElement>(preferred, dialog) : null) ?? $<HTMLElement>('.modal-close', dialog);
  target?.focus({ preventScroll: true });
}

function renderQuick(focusSelector?: string): void {
  if (!quickProductId) return;
  const p = productById(quickProductId);
  if (!p) return;
  const finish = p.finishes.find((f) => f.id === quickFinishId) ?? p.finishes[0]!;
  quickDialog.innerHTML = quickMarkup(p, finish);
  focusInside(quickDialog, focusSelector);
}

function openQuick(id: string): void {
  const p = productById(id);
  if (!p) return;
  quickProductId = id;
  quickFinishId = p.finishes[0]?.id ?? null;
  renderQuick();
  openDialog(quickDialog, '.quick-close');
}

/* ------------------------------------------------------------------ favorites */

function syncFavoriteUI(): void {
  $$<HTMLButtonElement>('[data-fav]').forEach((btn) => {
    const id = btn.dataset.fav!;
    const active = favorites.has(id);
    const p = productById(id);
    btn.innerHTML = active ? icons.heartFilled : icons.heart;
    btn.setAttribute('aria-pressed', String(active));
    btn.setAttribute('aria-label', `${active ? 'Убрать' : 'Добавить'} ${p?.name ?? 'товар'} ${active ? 'из избранного' : 'в избранное'}`);
    btn.closest('.product-card')?.classList.toggle('is-fav', active);
  });
  syncBadges();
}

function syncBadges(): void {
  const favBadge = $('#favorites-badge');
  const cmpBadge = $('#compare-badge');
  if (favBadge) {
    favBadge.textContent = String(favorites.size);
    favBadge.hidden = favorites.size === 0;
  }
  if (cmpBadge) {
    const shown = compareTouched ? compareIds.length : 0;
    cmpBadge.textContent = String(shown);
    cmpBadge.hidden = shown === 0;
  }
}

function toggleFavorite(id: string): void {
  const p = productById(id);
  if (!p) return;
  if (favorites.has(id)) {
    favorites.delete(id);
    toast(`${p.name} убран из избранного`);
  } else {
    favorites.add(id);
    toast(`${p.name} — в избранном`);
  }
  storeIds(FAV_KEY, favorites);
  syncFavoriteUI();
  if (quickDialog.open && quickProductId === id) renderQuick('[data-quick-fav]');
  if (favoritesDialog.open) renderFavorites('[data-remove-fav]');
}

function favoritesMarkup(): string {
  const list = [...favorites].map((id) => productById(id)).filter((p): p is Product => Boolean(p));
  const items = list.length
    ? `<ul class="fav-list">
        ${list
          .map((p, i) => {
            const finish = p.finishes[0];
            const compare = compareIds.includes(p.id);
            return `
          <li class="fav-item" style="--i:${i}">
            <button type="button" class="fav-thumb" data-open-product="${p.id}" aria-label="Открыть ${esc(p.name)}">
              <img src="${finish?.image ?? p.image}" alt="" width="240" height="240" loading="lazy" decoding="async">
            </button>
            <div class="fav-info">
              <p class="eyebrow">${esc(p.categoryLabel)}</p>
              <h3 class="fav-name">${esc(p.name)}</h3>
              <p class="fav-price">${esc(p.price)}</p>
              <div class="fav-actions">
                <button type="button" class="text-btn" data-open-product="${p.id}">Подробнее ${icons.arrowRight}</button>
                <button type="button" class="btn btn--mini ${compare ? 'is-active' : ''}" data-fav-compare="${p.id}">
                  ${compare ? icons.check : icons.plus}<span>${compare ? 'В сравнении' : 'Сравнить'}</span>
                </button>
              </div>
            </div>
            <button type="button" class="remove-btn" data-remove-fav="${p.id}" aria-label="Убрать ${esc(p.name)} из избранного">${icons.trash}</button>
          </li>`;
          })
          .join('')}
      </ul>
      <div class="fav-footer">
        <button type="button" class="btn btn--dark btn--wide" data-open-compare-from-fav>${icons.compare}<span>Сравнить избранное</span></button>
        <p class="fav-hint">Избранное хранится в этом браузере и никуда не отправляется.</p>
      </div>`
    : `<div class="fav-empty">
        <span class="fav-empty-icon">${icons.heart}</span>
        <h3>Пока пусто</h3>
        <p>Нажимайте на сердечко у устройств в коллекции — они появятся здесь и останутся, даже если закрыть сайт.</p>
        <button type="button" class="btn btn--dark" data-goto-collection-from-fav>Открыть коллекцию ${icons.arrowRight}</button>
      </div>`;
  return `
  <div class="fav-panel">
    <header class="fav-head">
      <div>
        <p class="eyebrow">Forma</p>
        <h2 class="modal-title" id="favorites-title">Избранное${list.length ? ` <span>${list.length}</span>` : ''}</h2>
      </div>
      <button type="button" class="modal-close modal-close--light" data-close-dialog data-autofocus aria-label="Закрыть избранное">${icons.close}</button>
    </header>
    ${items}
  </div>`;
}

function renderFavorites(focusSelector?: string): void {
  favoritesDialog.innerHTML = favoritesMarkup();
  focusInside(favoritesDialog, focusSelector);
}

function openFavorites(): void {
  renderFavorites();
  openDialog(favoritesDialog, '.fav-close, .modal-close');
}

/* ------------------------------------------------------------------ compare */

const pluralDevices = (n: number): string => (n === 1 ? 'устройство' : n === 2 || n === 3 || n === 4 ? 'устройства' : 'устройств');

function compareCellMarkup(p: Product, index: number): string {
  const finish = p.finishes[0];
  const image = finish?.image ?? p.image;
  return `
  <div class="cmp-product">
    <button type="button" class="remove-btn remove-btn--corner" data-cmp-remove="${index}" aria-label="Убрать ${esc(p.name)} из сравнения">${icons.close}</button>
    <div class="cmp-stage">
      <img src="${image}" alt="${esc(p.name)}" width="300" height="240" loading="lazy" decoding="async">
    </div>
    <label class="sr-only" for="cmp-select-${index}">Устройство ${index + 1}</label>
    <div class="cmp-select-wrap">
      <select class="cmp-select" id="cmp-select-${index}" data-cmp-slot="${index}">
        ${products
          .map(
            (o) =>
              `<option value="${o.id}" ${o.id === p.id ? 'selected' : ''} ${compareIds.includes(o.id) && o.id !== p.id ? 'disabled' : ''}>${esc(o.name)}</option>`,
          )
          .join('')}
      </select>
      ${icons.swap}
    </div>
    <p class="cmp-price">${esc(p.price)}</p>
  </div>`;
}

function compareTableMarkup(): string {
  const selected = compareIds.map((id) => productById(id)!).filter(Boolean);
  if (!selected.length) {
    return `
    <div class="cmp-empty">
      <span class="cmp-empty-art">${icons.compare}</span>
      <h3>Пока никого не сравниваем</h3>
      <p>Добавьте два или три устройства — Forma поставит их рядом и соберёт характеристики в одну таблицу.</p>
      <button type="button" class="btn btn--dark" data-cmp-add>${icons.plus}<span>Добавить устройство</span></button>
    </div>`;
  }
  const headCells = selected
    .map((p, i) => `<th scope="col" class="cmp-col">${compareCellMarkup(p, i)}</th>`)
    .join('');
  const rows = specRows
    .map(
      (row) => `
      <tr>
        <th scope="row">${row.label}</th>
        ${selected.map((p) => `<td>${esc(p.specs[row.key])}</td>`).join('')}
      </tr>`,
    )
    .join('');
  return `
  <p class="cmp-swipe" aria-hidden="true">Листайте таблицу вбок ${icons.arrowRight}</p>
  <div class="cmp-scroll" tabindex="0" role="region" aria-label="Таблица сравнения — прокручивается по горизонтали">
    <table class="cmp-table" style="--cols:${selected.length}">
      <thead>
        <tr>
          <th scope="col" class="cmp-corner"><span class="eyebrow">${selected.length} ${pluralDevices(selected.length)}</span></th>
          ${headCells}
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
  <div class="cmp-tools">
    ${
      selected.length < 3
        ? `<button type="button" class="btn btn--ghost" data-cmp-add>${icons.plus}<span>Добавить устройство</span></button>`
        : ''
    }
    <button type="button" class="btn btn--ghost" data-cmp-clear>Очистить сравнение</button>
  </div>`;
}

function compareMarkup(): string {
  const count = compareIds.length;
  return `
  <div class="cmp">
    <header class="cmp-head">
      <div class="cmp-head-copy">
        <p class="eyebrow">Сравнение</p>
        <h2 class="modal-title modal-title--xl" id="compare-title">Бок о бок</h2>
        <p class="cmp-sub">Характеристики выбранных устройств — в одной таблице. Можно выбрать до трёх.</p>
      </div>
      <button type="button" class="modal-close modal-close--light" data-close-dialog data-autofocus aria-label="Закрыть сравнение">${icons.close}</button>
    </header>
    ${compareTableMarkup()}
    ${
      count
        ? `<div class="cmp-foot"><button type="button" class="text-btn" data-cmp-to-collection>${icons.chevronLeft}Вернуться к коллекции</button><span class="cmp-note">Данные носят ознакомительный характер.</span></div>`
        : ''
    }
  </div>`;
}

function renderCompare(focusSelector?: string): void {
  compareDialog.innerHTML = compareMarkup();
  syncBadges();
  focusInside(compareDialog, focusSelector);
}

function openCompare(): void {
  // The "Бок о бок" showcase suggests three iPhones until the visitor changes the set.
  if (!compareIds.length && !compareTouched) compareIds = [...DEFAULT_COMPARE];
  renderCompare();
  openDialog(compareDialog, '.cmp .modal-close');
}

function addCompare(id?: string): boolean {
  let nextId = id;
  if (!nextId) {
    const priority = ['macbook-air-15', 'apple-watch-ultra-4', 'airpods-pro-3', 'mac-studio', ...products.map((p) => p.id)];
    nextId = priority.find((candidate) => !compareIds.includes(candidate));
  }
  if (!nextId || compareIds.includes(nextId)) return false;
  if (compareIds.length >= 3) {
    toast('В сравнении уже три устройства — уберите одно, чтобы добавить новое');
    return false;
  }
  compareIds.push(nextId);
  compareTouched = true;
  storeIds(CMP_KEY, compareIds);
  syncBadges();
  return true;
}

function removeCompareAt(index: number): void {
  compareIds.splice(index, 1);
  compareTouched = true;
  storeIds(CMP_KEY, compareIds);
  syncBadges();
}

/* ------------------------------------------------------------------ menu */

function menuMarkup(): string {
  return `
  <div class="menu">
    <div class="menu-top">
      <a class="brand" href="#top" aria-label="Forma — на главную" data-menu-top>
        ${logoMark()}<span class="brand-word">Forma</span>
      </a>
      <button type="button" class="modal-close modal-close--dark" data-close-dialog data-autofocus aria-label="Закрыть меню">${icons.close}</button>
    </div>
    <div class="menu-body">
      <nav class="menu-nav" aria-label="Меню сайта">
        <button type="button" class="menu-link" data-menu-collection><span class="menu-num">01</span><span class="menu-word">Коллекция</span>${icons.arrowUpRight}</button>
        ${(['iphone', 'macbook', 'mac-studio', 'watch', 'airpods'] as Category[])
          .map((c, i) => {
            const label = categories.find((x) => x.id === c)!.label;
            return `<button type="button" class="menu-link" data-menu-category="${c}"><span class="menu-num">${pad2(i + 2)}</span><span class="menu-word">${label}</span>${icons.arrowUpRight}</button>`;
          })
          .join('')}
        <button type="button" class="menu-link" data-menu-compare><span class="menu-num">07</span><span class="menu-word">Сравнить</span>${icons.arrowUpRight}</button>
        <button type="button" class="menu-link" data-menu-favorites><span class="menu-num">08</span><span class="menu-word">Избранное</span>${icons.arrowUpRight}</button>
      </nav>
      <aside class="menu-aside">
        <p class="menu-note">Forma — независимая выставка о технике, форме и внимании к деталям. Пять историй, тринадцать устройств, одна сцена.</p>
        <dl class="menu-facts">
          <div><dt>Историй</dt><dd>05</dd></div>
          <div><dt>Устройств</dt><dd>13</dd></div>
          <div><dt>Горизонта</dt><dd>2026</dd></div>
        </dl>
      </aside>
    </div>
    <p class="menu-legal">Независимый концепт. Не связан с Apple Inc.</p>
  </div>`;
}

function openMenu(): void {
  menuDialog.innerHTML = menuMarkup();
  openDialog(menuDialog, '.menu-link');
}

/* ------------------------------------------------------------------ hero logic */

const hero = $<HTMLElement>('.hero');
const heroSlidesEls = $$<HTMLElement>('.hero-slide', hero);
const heroBars = $$<HTMLElement>('#hero-bars i span');
const heroCount = $('#hero-count');
const HERO_MS = 6800;
const SWAP_MS = 880;

let currentSlide = 0;
let heroElapsed = 0;
let heroLast = performance.now();
let focusPaused = false;
let heroInView = true;
let heroAnimating = false;
let heroBooted = false;

function heroIsPaused(): boolean {
  return focusPaused || !heroInView || document.hidden || anyDialogOpen();
}

function paintBars(): void {
  heroBars.forEach((bar, i) => {
    bar.style.transform = `scaleX(${i < currentSlide ? 1 : 0})`;
  });
}

function artImage(img: HTMLImageElement | null, src: string): void {
  if (!img || img.getAttribute('src') === src) return;
  img.classList.add('is-swapping');
  const reveal = (): void => {
    requestAnimationFrame(() => img.classList.remove('is-swapping'));
  };
  img.addEventListener('load', reveal, { once: true });
  img.src = src;
  if (img.complete) reveal();
}

function applyHeroFinish(slideIndex: number, finishId: string): void {
  const slide = heroSlides[slideIndex];
  const el = heroSlidesEls[slideIndex];
  if (!slide || !el) return;
  const finish = slide.finishes.find((f) => f.id === finishId);
  if (!finish) return;
  el.querySelectorAll<HTMLButtonElement>(':scope .swatch').forEach((btn) => {
    const on = btn.dataset.finish === finishId;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
  const main = $<HTMLImageElement>('[data-art-main]', el);
  if (slide.art === 'iphone') {
    artImage(main, finish.image ?? '');
  } else if (slide.art === 'watch') {
    el.querySelectorAll<HTMLElement>('[data-watch-bg]').forEach((bg) => {
      bg.classList.toggle('is-on', bg.dataset.watchBg === finishId);
    });
  } else if (slide.art === 'macbook') {
    const art = $<HTMLElement>('[data-macbook-art]', el);
    const side = finishId === 'skyblue';
    art?.classList.toggle('is-alt', !side);
    artImage(main, side ? asset('hero/macbook-air-side.webp') : finish.image ?? '');
  } else if (slide.art === 'studio') {
    const art = $<HTMLElement>('.art--studio', el);
    art?.classList.toggle('is-dark', Boolean(finish.dark));
    const halo = $<HTMLElement>('.art-halo', el);
    if (halo) halo.style.background = finish.dark ? '#586070' : '#e7e8ec';
  }
}

function goToSlide(target: number, direction: 1 | -1, animate = true): void {
  const total = heroSlidesEls.length;
  const next = ((target % total) + total) % total;
  if (next === currentSlide || heroAnimating) return;
  const previous = currentSlide;
  const oldEl = heroSlidesEls[previous]!;
  const newEl = heroSlidesEls[next]!;
  currentSlide = next;
  heroElapsed = 0;
  if (heroCount) heroCount.textContent = pad2(next + 1);
  paintBars();

  newEl.removeAttribute('inert');
  newEl.removeAttribute('aria-hidden');
  newEl.classList.add('is-active');
  newEl.style.zIndex = '3';
  newEl.style.visibility = 'visible';
  oldEl.style.zIndex = '2';
  oldEl.style.visibility = 'visible';

  const finishSwap = (): void => {
    oldEl.classList.remove('is-active');
    oldEl.setAttribute('aria-hidden', 'true');
    oldEl.setAttribute('inert', '');
    oldEl.style.zIndex = '';
    oldEl.style.visibility = '';
    oldEl.style.transform = '';
    newEl.style.zIndex = '';
    newEl.style.transform = '';
    heroAnimating = false;
  };

  if (!animate || reduceMotion) {
    finishSwap();
    return;
  }

  heroAnimating = true;
  const enterFrom = direction === 1 ? '100%' : '-100%';
  const leaveTo = direction === 1 ? '-100%' : '100%';
  const easing = 'cubic-bezier(0.77, 0, 0.18, 1)';
  const inAnim = newEl.animate(
    [{ transform: `translate3d(0, ${enterFrom}, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
    { duration: SWAP_MS, easing, fill: 'both' },
  );
  const outAnim = oldEl.animate(
    [{ transform: 'translate3d(0, 0, 0)' }, { transform: `translate3d(0, ${leaveTo}, 0)` }],
    { duration: SWAP_MS, easing, fill: 'both' },
  );
  inAnim.finished
    .catch(() => undefined)
    .then(() => {
      inAnim.cancel();
      outAnim.cancel();
      finishSwap();
    });
}

function nextSlide(dir: 1 | -1): void {
  goToSlide(currentSlide + dir, dir);
}

function heroTick(now: number): void {
  const dt = Math.min(now - heroLast, 120);
  heroLast = now;
  if (!heroBooted) {
    requestAnimationFrame(heroTick);
    return;
  }
  const paused = heroIsPaused();
  hero.classList.toggle('is-paused', paused);
  if (!paused && !heroAnimating && !reduceMotion) {
    heroElapsed += dt;
    const progress = Math.min(heroElapsed / HERO_MS, 1);
    const bar = heroBars[currentSlide];
    if (bar) bar.style.transform = `scaleX(${progress})`;
    if (progress >= 1) {
      goToSlide(currentSlide + 1, 1);
    }
  }
  requestAnimationFrame(heroTick);
}

function initHero(): void {
  heroBars.forEach((bar, i) => {
    bar.style.transform = `scaleX(${i === 0 ? 0 : 0})`;
  });
  heroLast = performance.now();
  heroBooted = true;
  requestAnimationFrame(heroTick);

  hero.addEventListener('focusin', (e) => {
    focusPaused = (e.target as HTMLElement).matches(':focus-visible');
  });
  hero.addEventListener('focusout', (e) => {
    if (!hero.contains(e.relatedTarget as Node | null)) focusPaused = false;
  });
  hero.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextSlide(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextSlide(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToSlide(0, -1);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToSlide(heroSlidesEls.length - 1, 1);
    }
  });

  let touchStartX = 0;
  let touchStartY = 0;
  hero.addEventListener(
    'touchstart',
    (e) => {
      const t = e.touches[0];
      if (!t) return;
      touchStartX = t.clientX;
      touchStartY = t.clientY;
    },
    { passive: true },
  );
  hero.addEventListener(
    'touchend',
    (e) => {
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;
      if (Math.abs(dy) > 46 && Math.abs(dy) > Math.abs(dx) * 1.2) nextSlide(dy < 0 ? 1 : -1);
    },
    { passive: true },
  );

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        heroInView = Boolean(entry && entry.isIntersecting && entry.intersectionRatio > 0.2);
      },
      { threshold: [0, 0.2, 0.5] },
    );
    io.observe(hero);
  }

  prefersReduced.addEventListener('change', () => {
    reduceMotion = prefersReduced.matches;
  });
  if (heroCount) heroCount.textContent = '01';
  paintBars();
}

/* ------------------------------------------------------------------ scroll reveals + macro parallax */

function initReveals(): void {
  const nodes = $$<HTMLElement>('.reveal');
  if (!('IntersectionObserver' in window) || reduceMotion) {
    nodes.forEach((n) => n.classList.add('in-view'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  nodes.forEach((n) => io.observe(n));
}

let macroTilesEls: HTMLElement[] = [];
let sideEl: HTMLElement | null = null;
let sidePhones: HTMLElement[] = [];
let scrollTicking = false;

function updateScrollEffects(): void {
  scrollTicking = false;
  const vh = window.innerHeight;
  if (!reduceMotion && macroTilesEls.length) {
    const rect = macroTilesEls[0]!.parentElement!.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < vh) {
      const center = rect.top + rect.height / 2;
      const shift = Math.max(-1, Math.min(1, (center - vh / 2) / (vh / 2)));
      macroTilesEls.forEach((tile, i) => {
        const dir = i === 1 ? -1 : 1;
        tile.style.setProperty('--shift', (shift * dir).toFixed(3));
      });
    }
  }
  if (!reduceMotion && sideEl) {
    const rect = sideEl.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < vh) {
      const p = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height * 0.7)));
      sidePhones.forEach((phone, i) => {
        const base = [0.88, 1, 0.88][i] ?? 1;
        phone.style.setProperty('--rise', `${((1 - p) * base).toFixed(3)}`);
      });
    }
  }
}

function onScroll(): void {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(updateScrollEffects);
  }
}

function initScrollEffects(): void {
  macroTilesEls = $$<HTMLElement>('.macro-tile');
  sideEl = $<HTMLElement>('.side');
  sidePhones = $$<HTMLElement>('.side-phone');
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrollEffects();
}

/* ------------------------------------------------------------------ collection filters */

function spansForFilter(filter: 'all' | Category): Map<string, number> {
  const result = new Map<string, number>();
  for (const p of products) {
    let span = p.span;
    if (filter !== 'all') {
      if (p.category !== filter) continue;
      if (filter === 'mac-studio') span = 6;
      else if (filter === 'macbook' || filter === 'airpods') span = 3;
      else span = 2;
    }
    result.set(p.id, span);
  }
  return result;
}

function applyFilter(filter: 'all' | Category, animate = true): void {
  const grid = $('#product-grid');
  const cards = $$<HTMLElement>('.product-card', grid);
  const canAnimate = animate && !reduceMotion && typeof Element.prototype.animate === 'function';
  const first = new Map<string, DOMRect>();
  if (canAnimate) {
    cards.forEach((card) => {
      if (!card.hidden) first.set(card.dataset.id!, card.getBoundingClientRect());
    });
  }
  const spans = spansForFilter(filter);
  cards.forEach((card) => {
    const id = card.dataset.id!;
    const show = spans.has(id);
    card.hidden = !show;
    if (show) {
      card.dataset.span = String(spans.get(id));
      card.style.setProperty('--i', String($$('.product-card:not([hidden])', grid).indexOf(card)));
    }
  });
  $$<HTMLButtonElement>('.filter-chip').forEach((chip) => {
    const on = chip.dataset.filter === filter;
    chip.classList.toggle('is-active', on);
    chip.setAttribute('aria-pressed', String(on));
  });
  if (!canAnimate) return;
  cards.forEach((card) => {
    if (card.hidden) return;
    const f = first.get(card.dataset.id!);
    if (f) {
      const l = card.getBoundingClientRect();
      const dx = f.left - l.left;
      const dy = f.top - l.top;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || Math.abs(f.width - l.width) > 1) {
        card.animate(
          [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
          { duration: 520, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' },
        );
      }
    } else {
      card.animate(
        [
          { opacity: 0, transform: 'translateY(18px) scale(0.97)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        { duration: 440, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' },
      );
    }
  });
}

function scrollToCollection(filter?: 'all' | Category): void {
  if (filter) applyFilter(filter);
  const target = $('#collection');
  target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

/* ------------------------------------------------------------------ global events */

function handleAction(action: string, el: HTMLElement, event: Event): boolean {
  switch (action) {
    case 'goto-top':
      event.preventDefault();
      closeAllDialogs();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      return true;
    case 'goto-collection':
      scrollToCollection();
      return true;
    case 'goto-category':
      scrollToCollection(el.dataset.gotoCategory as Category);
      return true;
    case 'open-compare':
      openCompare();
      return true;
    case 'open-favorites':
      openFavorites();
      return true;
    case 'open-menu':
      openMenu();
      return true;
    case 'open-product':
      openQuick(el.dataset.openProduct!);
      return true;
    case 'close-dialog': {
      const dialog = el.closest('dialog');
      if (dialog) dialog.close();
      return true;
    }
    default:
      return false;
  }
}

function closeAllDialogs(): void {
  $$<HTMLDialogElement>('dialog[open]').forEach((d) => d.close());
}

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement | null;
  if (!target) return;
  const el = target.closest<HTMLElement>(
    '[data-goto-top],[data-goto-collection],[data-goto-category],[data-open-compare],[data-open-favorites],[data-open-menu],[data-open-product],[data-close-dialog],[data-hero-prev],[data-hero-next],[data-finish],[data-fav],[data-quick-finish],[data-quick-compare],[data-quick-fav],[data-cmp-add],[data-cmp-remove],[data-cmp-clear],[data-cmp-to-collection],[data-fav-compare],[data-remove-fav],[data-open-compare-from-fav],[data-goto-collection-from-fav],[data-filter],[data-menu-top],[data-menu-collection],[data-menu-category],[data-menu-compare],[data-menu-favorites]',
  );
  if (!el) return;

  const d = el.dataset;

  if (d.heroPrev !== undefined) {
    nextSlide(-1);
    return;
  }
  if (d.heroNext !== undefined) {
    nextSlide(1);
    return;
  }
  if (d.finish && d.slide) {
    applyHeroFinish(Number(d.slide), d.finish);
    return;
  }
  if (d.filter) {
    applyFilter(d.filter as 'all' | Category);
    return;
  }
  if (d.fav) {
    toggleFavorite(d.fav);
    return;
  }
  if (d.quickFinish) {
    quickFinishId = d.quickFinish;
    renderQuick(`[data-quick-finish="${d.quickFinish}"]`);
    return;
  }
  if (d.quickCompare) {
    const id = d.quickCompare;
    if (compareIds.includes(id)) {
      closeDialog(quickDialog);
      openCompare();
      return;
    }
    const added = addCompare(id);
    if (added) {
      toast('Добавлено в сравнение');
      renderQuick('[data-quick-compare]');
    } else if (compareIds.length >= 3) {
      closeDialog(quickDialog);
      openCompare();
    }
    return;
  }
  if (d.quickFav) {
    toggleFavorite(d.quickFav);
    return;
  }
  if (d.cmpAdd !== undefined) {
    const added = addCompare();
    if (added) {
      const index = compareIds.length - 1;
      renderCompare(`#cmp-select-${index}`);
      if (favoritesDialog.open) renderFavorites();
    } else if (compareIds.length >= 3) {
      toast('В сравнении уже три устройства');
    }
    return;
  }
  if (d.cmpRemove !== undefined) {
    const index = Number(d.cmpRemove);
    removeCompareAt(index);
    renderCompare();
    if (favoritesDialog.open) renderFavorites();
    return;
  }
  if (d.cmpClear !== undefined) {
    compareIds = [];
    compareTouched = true;
    storeIds(CMP_KEY, compareIds);
    renderCompare();
    return;
  }
  if (d.cmpToCollection !== undefined) {
    closeDialog(compareDialog);
    setTimeout(() => scrollToCollection(), 30);
    return;
  }
  if (d.favCompare) {
    const id = d.favCompare;
    if (compareIds.includes(id)) {
      closeDialog(favoritesDialog);
      openCompare();
    } else if (addCompare(id)) {
      toast('Добавлено в сравнение');
      renderFavorites(`[data-fav-compare="${id}"]`);
    } else {
      toast('В сравнении уже три устройства');
    }
    return;
  }
  if (d.removeFav) {
    toggleFavorite(d.removeFav);
    return;
  }
  if (d.openCompareFromFav !== undefined) {
    // "Сравнить избранное" builds a fresh set from saved devices (up to three).
    const favIds = [...favorites].slice(0, 3);
    if (favIds.length === 1) {
      const partner = ['iphone-18-pro', 'macbook-air-15', 'apple-watch-ultra-4'].find((id) => !favIds.includes(id));
      if (partner) favIds.push(partner);
    }
    if (favIds.length) {
      compareIds = favIds;
      compareTouched = true;
      storeIds(CMP_KEY, compareIds);
    }
    closeDialog(favoritesDialog);
    setTimeout(() => openCompare(), 30);
    return;
  }
  if (d.gotoCollectionFromFav !== undefined) {
    closeDialog(favoritesDialog);
    setTimeout(() => scrollToCollection(), 30);
    return;
  }
  if (d.menuTop !== undefined) {
    event.preventDefault();
    closeDialog(menuDialog);
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    return;
  }
  if (d.menuCollection !== undefined) {
    closeDialog(menuDialog);
    setTimeout(() => scrollToCollection(), 40);
    return;
  }
  if (d.menuCategory) {
    closeDialog(menuDialog);
    const cat = d.menuCategory as Category;
    setTimeout(() => scrollToCollection(cat), 40);
    return;
  }
  if (d.menuCompare !== undefined) {
    closeDialog(menuDialog);
    setTimeout(() => openCompare(), 40);
    return;
  }
  if (d.menuFavorites !== undefined) {
    closeDialog(menuDialog);
    setTimeout(() => openFavorites(), 40);
    return;
  }

  // generic actions: data-goto-top / data-goto-collection / data-goto-category / data-open-* / data-close-dialog
  const generic = [
    'gotoTop',
    'gotoCollection',
    'gotoCategory',
    'openCompare',
    'openFavorites',
    'openMenu',
    'openProduct',
    'closeDialog',
  ].find((key) => d[key] !== undefined);
  if (generic) {
    if (generic === 'closeDialog' && el.closest('dialog')) {
      // handled below for any nested close button
    }
    const action = generic.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
    if (el.closest('dialog') && (generic === 'openProduct' || generic === 'openCompare' || generic === 'openFavorites')) {
      closeAllDialogs();
    }
    handleAction(action, el, event);
  }
});

document.addEventListener('change', (event) => {
  const target = event.target as HTMLElement;
  if (!(target instanceof HTMLSelectElement) || !target.matches('.cmp-select')) return;
  const index = Number(target.dataset.cmpSlot);
  const value = target.value;
  if (!value || compareIds.includes(value)) {
    renderCompare();
    return;
  }
  compareIds[index] = value;
  compareTouched = true;
  storeIds(CMP_KEY, compareIds);
  renderCompare(`#cmp-select-${index}`);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (anyDialogOpen()) return; // native dialog handles Esc
});

/* ------------------------------------------------------------------ boot */

initHero();
initReveals();
initScrollEffects();
syncBadges();
applyFilter('all', false);
if (window.location.hash === '#collection') {
  requestAnimationFrame(() => $('#collection').scrollIntoView({ block: 'start' }));
}
document.documentElement.classList.add('is-ready');
