/** Hand-drawn SVG icon set — no runtime icon dependency. */

export const logoMark = (cls = ''): string => `
<svg class="logo-mark ${cls}" viewBox="0 0 36 30" fill="none" aria-hidden="true">
  <g transform="rotate(-28 18 15)" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round">
    <rect x="3.2" y="2.8" width="29.6" height="6.4" rx="3.2"/>
    <rect x="8.2" y="11.8" width="24.6" height="6.4" rx="3.2"/>
    <rect x="3.2" y="20.8" width="29.6" height="6.4" rx="3.2"/>
  </g>
</svg>`;

export const icons = {
  arrowUpRight: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M8.5 7H17v8.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  chevronLeft: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m14.5 6-6 6 6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9.5 6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20.2c-.3 0-.6-.1-.8-.3C7.2 16.8 3.6 13.6 3.6 9.4 3.6 6.6 5.8 4.4 8.5 4.4c1.4 0 2.7.7 3.5 1.8.8-1.1 2.1-1.8 3.5-1.8 2.7 0 4.9 2.2 4.9 5 0 4.2-3.6 7.4-7.6 10.5-.2.2-.5.3-.8.3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
  heartFilled: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.2c-.3 0-.6-.1-.8-.3C7.2 16.8 3.6 13.6 3.6 9.4 3.6 6.6 5.8 4.4 8.5 4.4c1.4 0 2.7.7 3.5 1.8.8-1.1 2.1-1.8 3.5-1.8 2.7 0 4.9 2.2 4.9 5 0 4.2-3.6 7.4-7.6 10.5-.2.2-.5.3-.8.3Z"/></svg>`,
  compare: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="4.8" width="17" height="14.4" rx="3.4" stroke="currentColor" stroke-width="1.7"/><path d="M12 5.4v13.2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 7h14M9.5 7V5.2c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V7m-7.3 0 .7 11.4c0 .9.7 1.6 1.6 1.6h5c.9 0 1.6-.7 1.6-1.6L18.8 7M10 11v5m4-5v5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  swap: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 4 4 7l3 3M4 7h11a3 3 0 0 1 3 3v1M17 20l3-3-3-3m3 3H9a3 3 0 0 1-3-3v-1" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  spark: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3c.6 4.8 3.2 7.4 8 8-4.8.6-7.4 3.2-8 8-.6-4.8-3.2-7.4-8-8 4.8-.6 7.4-3.2 8-8Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
};

export type IconName = keyof typeof icons;
