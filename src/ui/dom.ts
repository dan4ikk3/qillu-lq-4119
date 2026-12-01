export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Лёгкая разметка: **жирный** и *курсив*. Всё остальное экранируется. */
export function formatText(raw: string): string {
  return escapeHtml(raw)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

export function plainText(raw: string): string {
  return raw.replace(/\*\*/g, '').replace(/\*/g, '');
}

export function qs<T extends Element = HTMLElement>(root: ParentNode, sel: string): T {
  const el = root.querySelector(sel);
  if (!el) throw new Error('Missing element: ' + sel);
  return el as T;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  html?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function trapFocus(root: HTMLElement): () => void {
  const selector =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const previous = document.activeElement as HTMLElement | null;
  const focusables = (): HTMLElement[] =>
    Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
      (n) => n.offsetParent !== null || n === document.activeElement,
    );
  const first = focusables()[0];
  first?.focus();

  const onKey = (e: KeyboardEvent): void => {
    if (e.key !== 'Tab') return;
    const list = focusables();
    if (!list.length) return;
    const idx = list.indexOf(document.activeElement as HTMLElement);
    const next = e.shiftKey ? (idx <= 0 ? list.length - 1 : idx - 1) : (idx + 1) % list.length;
    const target = list[next];
    if (target) {
      e.preventDefault();
      target.focus();
    }
  };
  root.addEventListener('keydown', onKey);
  return () => {
    root.removeEventListener('keydown', onKey);
    previous?.focus?.();
  };
}

export function formatClock(s: string): string {
  return /^\d{2}:\d{2}$/.test(s) ? s : '02:14';
}
