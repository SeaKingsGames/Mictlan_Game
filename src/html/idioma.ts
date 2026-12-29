import { h } from './dom.ts';

/** Idiomas: el juego se escribe en español y public/idiomas.js lo traduce en pantalla (ver README). */
interface Idiomas { lang: string; t(s: string): string; selector(el: HTMLElement): void }
const ski = (): Idiomas | undefined => (window as unknown as { SKI?: Idiomas }).SKI;

/** El texto como lo ve el jugador (para buscar y ordenar cartas en su idioma). */
export const t = (s: string): string => ski()?.t(s) ?? s;

/** Selector de idioma. */
export function languagePicker(): HTMLElement {
  const el = h('span', { class: 'idioma' });
  ski()?.selector(el);
  return el;
}
