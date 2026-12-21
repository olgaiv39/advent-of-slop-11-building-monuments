import type {Text} from './data';
export type Language = 'pl'|'en';
const preference = 'warszawa-czeka-lang';
function readLanguage():Language {
  const given = new URLSearchParams(location.search).get('lang');
  if (given === 'en' || given === 'pl') return given;
  try {
    const saved = localStorage.getItem(preference);
    if (saved === 'en' || saved === 'pl') return saved;
  } catch { /* Continue with browser settings. */ }
  return (navigator.languages ?? [navigator.language]).some(value => /^pl(?:-|$)/i.test(value)) ? 'pl' : 'en';
}
export let lang = readLanguage();
export const l = (pl:string,en:string) => lang === 'pl' ? pl : en;
export const tx = (text:Text) => text[lang === 'pl' ? 0 : 1];
export function useLanguage(next:Language) {
  lang = next;
  const url = new URL(location.href);
  url.searchParams.set('lang',next);
  history.replaceState(history.state,'',url);
  try { localStorage.setItem(preference,next); } catch { /* Session remains usable. */ }
  document.documentElement.lang = lang;
  window.dispatchEvent(new Event('warsaw-language'));
}
export function localLink(hash = location.hash) {
  const url = new URL(location.href);
  url.search = '';
  url.searchParams.set('lang',lang);
  url.hash = hash;
  return url.href;
}
export function dateText(date:string) {
  const [year='',month,day] = date.split('-');
  if (!month) return year;
  return new Intl.DateTimeFormat(lang === 'pl' ? 'pl-PL':'en-GB',{
    day:day ? 'numeric':undefined,month:'long',year:'numeric',timeZone:'UTC',
  }).format(new Date(Date.UTC(+year,+month-1,+(day ?? 1))));
}
export const number = (value:number, digits = 0) => new Intl.NumberFormat(lang,{maximumFractionDigits:digits}).format(value);
export const escape = (value:string) => value.replace(/[&<>"']/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char] ?? char));
export const names = {
  home:['Strona główna','Home'], map:['Mapa','Map'], monument:['Pomnik','Monument'], timeline:['Kalendarium','Timeline'],
  passenger:['Perspektywa pasażera','Passenger perspective'], sources:['Źródła i metoda','Sources & method'],
  announcement:['Zapowiedź','Announcement'], study:['Studium / analizy','Study / analysis'], design:['Projektowanie','Design'],
  preliminary:['Projekt wstępny','Preliminary design'], environment:['Przygotowanie środowiskowe','Environmental preparation'],
  approval:['Decyzja administracyjna','Administrative decision'], procedure:['Postępowanie administracyjne','Administrative proceedings'], procurement:['Zamówienie','Procurement'],
  opening:['Otwarcie','Opening'], revision:['Zmiana harmonogramu','Schedule revision'], funding:['Finansowanie','Funding'],
  tram:['Tramwaj','Tram'], hub:['Węzeł','Interchange'], metro:['Metro','Metro'],
  primary:['Źródło pierwotne','Primary source'], contemporary:['Relacja z epoki','Contemporary reporting'], retrospective:['Relacja retrospektywna','Retrospective reporting'],
} as const;
document.documentElement.lang = lang;
