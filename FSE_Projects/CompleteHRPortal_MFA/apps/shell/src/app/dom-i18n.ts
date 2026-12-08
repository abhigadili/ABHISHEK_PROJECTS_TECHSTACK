/**
 * Page-wide phrase translation. Most remotes still render some English literals (button labels, titles, table headings,
 * form labels, empty states). This observer translates every such text node / placeholder / aria-label / title in the whole
 * document (shell + all React and Angular remotes) from a phrase dictionary whenever the language is te or hi, and restores
 * the English original when the language is switched back. It only edits text nodes and attributes in place (never adds or
 * removes DOM), so React / Angular keep working. Unknown text (names, data from the API) is left untouched.
 */
import PHRASES from '../../../../libs/i18n/src/phrases.json';

type Lang = 'en' | 'te' | 'hi';
const DICT = PHRASES as Record<'te' | 'hi', Record<string, string>>;
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE', 'NOSCRIPT', 'OPTION_VALUE']);
const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

const VERBS: Record<'te' | 'hi', Record<string, string>> = {
  te: {
    new: 'కొత్త',
    edit: 'సవరించు',
    add: 'జోడించు',
    delete: 'తొలగించు',
    create: 'సృష్టించు',
    view: 'చూడండి',
    remove: 'తొలగించు',
  },
  hi: {
    new: 'नया',
    edit: 'संपादित करें',
    add: 'जोड़ें',
    delete: 'हटाएँ',
    create: 'बनाएँ',
    view: 'देखें',
    remove: 'हटाएँ',
  },
};

const DAYS_ORDER = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const MONTHS_ORDER = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DAYS: Record<'te' | 'hi', string[]> = {
  te: ['సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని', 'ఆది'],
  hi: ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'],
};
const MONTHS: Record<'te' | 'hi', string[]> = {
  te: ['జన', 'ఫిబ్ర', 'మార్చి', 'ఏప్రి', 'మే', 'జూన్', 'జూలై', 'ఆగ', 'సెప్టెం', 'అక్టో', 'నవం', 'డిసెం'],
  hi: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'],
};

let lang: Lang = 'en';
const lookup = (key: string): string | undefined => (lang === 'en' ? undefined : DICT[lang][key]);

/** Translate one phrase; returns undefined when nothing in it is known. */
function translate(raw: string): string | undefined {
  const text = raw.replace(/\s+/g, ' ').trim();
  if (!text || !/[A-Za-z]{2}/.test(text)) return undefined;
  const direct = lookup(text.toLowerCase());
  if (direct) return direct;
  if (/^[A-Z][A-Z0-9_ ]+$/.test(text)) {
    const e = lookup(text.replace(/_/g, ' ').toLowerCase());
    if (e) return e;
  } // enum codes: FULL_TIME, IN_PROGRESS, MALE …
  // "Active · 5", "Approved · 1" (status chips with counts) and other " · " compounds
  if (text.includes(' · ')) {
    const parts = text.split(' · ');
    const out = parts.map((p) => translate(p) ?? p);
    return out.some((p, i) => p !== parts[i]) ? out.join(' · ') : undefined;
  }
  // trailing punctuation: "Label:", "Name *", "Name*", "Question?"
  const m = text.match(/^(.*?)([:?*… ]+)$/);
  if (m && m[1]) {
    const t = translate(m[1]);
    if (t) return t + m[2];
  }
  // "New X" / "Edit X" / "Delete X?" built from a known noun
  const v = text.match(/^(new|edit|add|delete|create|view|remove) (.+?)(\?)?$/i);
  if (v) {
    const noun = lookup(v[2].toLowerCase());
    if (noun) {
      const verb = VERBS[lang as 'te' | 'hi'][v[1].toLowerCase()];
      return lang === 'te'
        ? (v[1].toLowerCase() === 'new' ? `${verb} ${noun}` : `${noun} ${verb}`) + (v[3] ?? '')
        : (v[1].toLowerCase() === 'new' ? `${verb} ${noun}` : `${noun} ${verb}`) + (v[3] ?? '');
    }
  }
  // weekday / month headers: "MON 30 NOV", "1 DEC"
  const dt = text.match(
    /^(?:(mon|tue|wed|thu|fri|sat|sun)\s+)?(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)$/i
  );
  if (dt && lang !== 'en') {
    const d = DAYS_ORDER.indexOf((dt[1] ?? '').toLowerCase());
    return `${d >= 0 ? DAYS[lang][d] + ' ' : ''}${dt[2]} ${MONTHS[lang][MONTHS_ORDER.indexOf(dt[3].toLowerCase())]}`;
  }
  // "of 21 working days", "days across 6 types", "3 of 22 people"
  const oc = text.match(/^days across (\d+) types$/i);
  if (oc) return lang === 'te' ? `${oc[1]} రకాలలో రోజులు` : `${oc[1]} प्रकारों में दिन`;
  const of1 = text.match(/^of (\d+) (.+)$/i);
  if (of1) {
    const r = translate(of1[2]);
    if (r) return lang === 'te' ? `${of1[1]} ${r} లో` : `${of1[1]} ${r} में`;
  }
  const of2 = text.match(/^(\d+) of (\d+) (.+)$/i);
  if (of2) {
    const r = translate(of2[3]);
    if (r) return `${of2[1]} / ${of2[2]} ${r}`;
  }
  // number + known noun: "5 enrolments", "60% free", "99% of all endpoints"
  const np = text.match(/^(\d+(?:\.\d+)?%?) (.+)$/);
  if (np) {
    const r = translate(np[2]);
    if (r) return `${np[1]} ${r}`;
  }
  const ns = text.match(/^(.+?) (\d+)$/);
  if (ns) {
    const r = translate(ns[1]);
    if (r) return `${r} ${ns[2]}`;
  }
  // "1 – 20 of 100" (paginators)
  const pg = text.match(/^(\d+)\s*[–-]\s*(\d+)\s+of\s+(\d+)$/i);
  if (pg) return `${pg[1]} – ${pg[2]} / ${pg[3]}`;
  const ofn = text.match(/^of (\d+)$/i);
  if (ofn) return `/ ${ofn[1]}`;
  // mixed text (part already translated through t(), part English from a page literal): translate the English runs word-window by word-window
  if (/[^\x00-\x7F]/.test(text) && /[A-Za-z]{2}/.test(text)) {
    const words = text.split(' ');
    const out: string[] = [];
    let changed = false;
    for (let i = 0; i < words.length; ) {
      let hit = '';
      let used = 0;
      for (let len = Math.min(6, words.length - i); len >= 1; len--) {
        const win = words.slice(i, i + len).join(' ');
        const core = win.replace(/^[("'\[]+|[)"'\].,:;!?*…]+$/g, '');
        const t = lookup(core.toLowerCase());
        if (t && /[A-Za-z]/.test(core)) {
          hit = win.replace(core, t);
          used = len;
          break;
        }
      }
      if (used) {
        out.push(hit);
        i += used;
        changed = true;
      } else {
        out.push(words[i]);
        i++;
      }
    }
    if (changed) return out.join(' ');
  }
  return undefined;
}

type Rec = { orig: string; out: string };
const TEXT = new WeakMap<Node, Rec>();
const ATTR = new WeakMap<Element, Record<string, Rec>>();

function textNode(n: Text) {
  const p = n.parentElement;
  if (
    !p ||
    SKIP_TAGS.has(p.tagName) ||
    p.closest('[data-no-i18n], .material-icons, .mat-icon, mat-icon, [contenteditable=true]')
  )
    return;
  const cur = n.data;
  const rec = TEXT.get(n);
  const orig = rec && cur === rec.out ? rec.orig : cur;
  const out = lang === 'en' ? undefined : translate(orig);
  if (out !== undefined) {
    const lead = orig.match(/^\s*/)![0],
      trail = orig.match(/\s*$/)![0];
    const val = lead + out + trail;
    if (val !== cur) n.data = val;
    TEXT.set(n, { orig, out: val });
  } else if (rec && cur === rec.out) {
    n.data = rec.orig;
    TEXT.delete(n);
  }
}

function attrs(el: Element) {
  for (const a of ATTRS) {
    const cur = el.getAttribute(a);
    if (cur === null) continue;
    const m = ATTR.get(el) ?? {};
    const rec = m[a];
    const orig = rec && cur === rec.out ? rec.orig : cur;
    const out = lang === 'en' ? undefined : translate(orig);
    if (out !== undefined) {
      if (out !== cur) el.setAttribute(a, out);
      m[a] = { orig, out };
      ATTR.set(el, m);
    } else if (rec && cur === rec.out) {
      el.setAttribute(a, rec.orig);
      delete m[a];
    }
  }
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) {
    textNode(root as Text);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (SKIP_TAGS.has(el.tagName) || el.closest('[data-no-i18n]')) return;
  attrs(el);
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n: Node | null;
  while ((n = tw.nextNode())) {
    if (n.nodeType === Node.TEXT_NODE) textNode(n as Text);
    else {
      const e = n as Element;
      if (SKIP_TAGS.has(e.tagName)) {
        /* children skipped by textNode check */
      }
      attrs(e);
    }
  }
}

export function installDomI18n(): void {
  if ((window as any).__hrpDomI18n) return;
  (window as any).__hrpDomI18n = true;
  const pending = new Set<Node>();
  let raf = 0;
  const flush = () => {
    raf = 0;
    const batch = [...pending];
    pending.clear();
    for (const n of batch) if (n.isConnected) walk(n);
  };
  const queue = (n: Node) => {
    pending.add(n);
    if (!raf) raf = requestAnimationFrame(flush);
  };
  const current = () => (document.documentElement.lang as Lang) || 'en';
  const apply = () => {
    lang = (['te', 'hi'].includes(current()) ? current() : 'en') as Lang;
    walk(document.body);
  };

  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'childList') m.addedNodes.forEach((n) => queue(n));
      else if (m.type === 'characterData') queue(m.target);
      else if (m.type === 'attributes') queue(m.target);
    }
  }).observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRS,
  });
  new MutationObserver(() => apply()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
  apply();
}
