import { trapFocus } from './dom';

export class ModalManager {
  private root: HTMLElement;
  private release: (() => void) | null = null;
  private onClose: (() => void) | null = null;
  private active: HTMLElement | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.active) {
        e.preventDefault();
        this.close();
      }
    });
  }

  isOpen(): boolean {
    return this.active !== null;
  }

  open(content: HTMLElement, onClose?: () => void): void {
    this.close();
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.appendChild(content);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) this.close();
    });
    this.root.appendChild(backdrop);
    this.active = backdrop;
    this.onClose = onClose ?? null;
    document.body.classList.add('modal-open');
    this.release = trapFocus(content);
  }

  close(): void {
    if (!this.active) return;
    this.release?.();
    this.release = null;
    this.active.remove();
    this.active = null;
    document.body.classList.remove('modal-open');
    const cb = this.onClose;
    this.onClose = null;
    cb?.();
  }
}
