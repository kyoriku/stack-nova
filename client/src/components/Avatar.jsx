// Initial-letter avatar with a stable, muted hue per username.
const hueOf = (name = '') => [...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7);

export const Avatar = ({ name, size = 'sm' }) => (
  <span
    aria-hidden="true"
    style={{ '--h': hueOf(name) }}
    className={`inline-flex flex-shrink-0 items-center justify-center rounded-full font-semibold uppercase select-none
      bg-[oklch(93%_0.035_var(--h))] text-[oklch(42%_0.08_var(--h))]
      dark:bg-[oklch(36%_0.045_var(--h))] dark:text-[oklch(90%_0.045_var(--h))]
      ${size === 'lg' ? 'h-12 w-12 text-lg' : 'h-6 w-6 text-[11px]'}`}
  >
    {name?.[0] ?? '?'}
  </span>
);
