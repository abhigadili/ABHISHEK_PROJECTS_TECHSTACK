/**
 * Table cells that don't fit show an ellipsis plus a "more" link; hovering shows the full text as a tooltip and
 * clicking the link opens a popover with the whole content (and a copy button). Works for every table in every
 * remote (Material, MUI and plain .hrp-table) without touching framework-owned DOM: it only toggles a class and sets `title`.
 */
const CELL = '.hrp-table td, .mat-mdc-cell, .MuiTableCell-body';
const INTERACTIVE = 'a, button, input, select, textarea, mat-select, mat-checkbox, mat-slide-toggle, .mat-mdc-checkbox';
const LINK_ZONE = 52;

export function installCellPopover(): void {
  if ((window as any).__hrpCellPop) return;
  (window as any).__hrpCellPop = true;
  let pop: HTMLElement | null = null;
  const close = () => {
    pop?.remove();
    pop = null;
  };
  const textOf = (c: HTMLElement) => (c.innerText || c.textContent || '').replace(/\s+\n/g, '\n').trim();

  let timer: number | undefined;
  const scan = () => {
    timer = undefined;
    document.querySelectorAll<HTMLElement>(CELL).forEach((c) => {
      const over = c.scrollWidth > c.clientWidth + 1 && !c.querySelector(INTERACTIVE);
      if (over !== c.classList.contains('hrp-more')) c.classList.toggle('hrp-more', over);
      if (over) {
        const t = textOf(c);
        if (c.title !== t) c.title = t.length > 600 ? t.slice(0, 600) + '…' : t;
      }
    });
  };
  const schedule = () => {
    if (timer === undefined) timer = window.setTimeout(scan, 180);
  };
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', schedule);
  schedule();

  document.addEventListener(
    'click',
    (ev) => {
      const t = ev.target as HTMLElement;
      if (pop && !pop.contains(t)) close();
      const c = t.closest?.(CELL) as HTMLElement | null;
      if (!c || !c.classList.contains('hrp-more')) return;
      const r = c.getBoundingClientRect();
      if (ev.clientX < r.right - LINK_ZONE) return; // only the "more" link opens the popover; the rest of the cell keeps its normal click behaviour
      ev.stopPropagation();
      ev.preventDefault();
      close();
      const full = textOf(c);
      pop = document.createElement('div');
      pop.className = 'hrp-cell-pop';
      pop.setAttribute('role', 'dialog');
      const head = document.createElement('div');
      head.className = 'hrp-cell-pop-head';
      const col =
        c.closest('table')?.querySelectorAll('th')[(c as HTMLTableCellElement).cellIndex]?.textContent?.trim() ||
        'Full content';
      const title = document.createElement('strong');
      title.textContent = col;
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.textContent = 'Copy';
      copy.onclick = () => {
        navigator.clipboard?.writeText(full).then(() => {
          copy.textContent = 'Copied';
        });
      };
      const x = document.createElement('button');
      x.type = 'button';
      x.textContent = '✕';
      x.setAttribute('aria-label', 'Close');
      x.onclick = close;
      head.append(title, copy, x);
      const body = document.createElement('div');
      body.className = 'hrp-cell-pop-body';
      body.textContent = full;
      pop.append(head, body);
      document.body.appendChild(pop);
      const pw = pop.offsetWidth,
        ph = pop.offsetHeight;
      let left = Math.min(Math.max(8, r.right - pw), window.innerWidth - pw - 8);
      let top = r.bottom + 6;
      if (top + ph > window.innerHeight - 8) top = Math.max(8, r.top - ph - 6);
      pop.style.left = `${left}px`;
      pop.style.top = `${top}px`;
    },
    true
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
  window.addEventListener('scroll', close, true);
}
