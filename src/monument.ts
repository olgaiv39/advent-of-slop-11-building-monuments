import { age, monumentHeight, projects } from './data';
import { escape, l, number } from './locale';

export const elapsedText = (date:string, today:Date) => {
  const {years,months,approximate} = age(date,today);
  const approx = approximate && date.length===4 ? l('ok. ','approx. ') : approximate ? '≈ ' : '';
  return approx + number(years) + l(' l.',' yr') + (date.length > 4 ? ' ' + number(months) + l(' mies.',' mo') : '');
};
export const heightExplanation = () => l(
  'Wysokość każdej kolumny odpowiada czasowi, który upłynął od pierwszej udokumentowanej zapowiedzi inwestycji. Nie jest to miara opóźnienia.',
  'Each column represents the time since a project’s first documented announcement. It is not a measure of construction delay.',
);

export function sculpture(today:Date, selected:string, compared:string, reverse:boolean, interactive:boolean, animate:boolean) {
  const ordered = reverse ? [...projects].reverse() : projects;
  const dx = reverse ? -29 : 29;
  const label = escape(l('Pomnik z pięciu kolumn. Wysokości wynikają z udokumentowanych lat oczekiwania.','A five-column monument. Heights are based on elapsed time since documented announcements.'));
  const grid = Array.from({length:11},(_,i) => {
    const x = 25+i*70;
    const y = 357 + i*12;
    return `<path d="M${x} 351 l-140 171 M0 ${y} H760" />`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" class="sculpture" viewBox="0 0 760 495" ${interactive ? 'aria-label="'+label+'"' : 'role="img" aria-label="'+label+'"'} >
  <defs>
    <linearGradient id="stone-face" x1="0" x2="1" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#eadcc0"/><stop offset=".42" stop-color="#bcad91"/><stop offset="1" stop-color="#756a5a"/></linearGradient>
    <linearGradient id="stone-side" x1="0" x2="1"><stop stop-color="#6e6153"/><stop offset="1" stop-color="#423b34"/></linearGradient>
    <linearGradient id="floor-light" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#484137"/><stop offset="1" stop-color="#222420"/></linearGradient>
    <pattern id="aggregate" width="31" height="27" patternUnits="userSpaceOnUse"><path d="M1 4h1 M10 2h2 M16 9h1 M29 24h1 M7 22h1 M13 16h1 M24 8h1 M5 11h1 M19 22h2 M28 17h1 M25 3h1" stroke="#1b1715" stroke-width=".7" opacity=".3"/><path d="M4 13h2 M15 25h1 M22 11h3 M25 19h1" stroke="#fdf1db" stroke-width=".8" opacity=".4"/></pattern>
    <linearGradient id="sweep"><stop stop-color="#1f211e"/><stop offset=".8" stop-color="#1f211e" stop-opacity="0"/></linearGradient>
  </defs>
  <rect x="0" y="350" width="760" height="145" fill="url(#floor-light)" opacity=".8"/>
  <g stroke="#c6bca2" opacity=".16" stroke-width=".75">${grid}</g><rect x="0" y="350" width="105" height="145" fill="url(#sweep)"/>
  <path d="M36 393 L664 393 729 343 109 343Z" fill="#141614" opacity=".75"/>
  <path d="M42 386 L652 386 705 345 95 345Z" fill="#716a58" stroke="#96846c" stroke-width=".6"/>
  <path d="M42 386 H652 V406 H42Z M652 386 705 345 V363 L652 406Z" fill="#35352e" stroke="#776958" stroke-width=".6"/>
  <path d="M59 394H636 M59 398H636" stroke="#b09b7b" stroke-width=".55" opacity=".48"/>
  <g fill="#b5ac97" font-family="monospace" font-size="9" opacity=".83">
    ${[5,10,15,20].map(year => `<path d="M35 ${365-year*14} H696" stroke="#a19783" stroke-width=".5" stroke-dasharray="2 7" opacity=".45"/><text x="21" y="${369-year*14}" text-anchor="end">${year}</text>`).join('')}
  </g>
  ${ordered.map((project,i) => {
    const x = 83+i*115, y = 365;
    const width = 60+(i%3)*6;
    const height = monumentHeight(project.earliest.date,today)*14;
    const top = y-height;
    const isActive = selected === project.id || compared === project.id;
    const front = `M${x} ${top}h${width}V${y}H${x}Z`;
    const content = escape(project.name + ' · ' + elapsedText(project.earliest.date,today));
    const action = interactive ? `role="button" tabindex="0" aria-label="${content}" aria-pressed="${selected === project.id}" data-tower="${project.id}"` : 'aria-hidden="true"';
    return `<g ${action} class="tower${isActive ? ' tower-active':''}${animate ? ' rising':''}" style="--column-delay:${i*105}ms">
      <path d="M${x} ${y} h${width} l${height*.26} -33 h-${width}Z" fill="#1b1b16" opacity=".40"/>
      <path d="${front}" fill="url(#stone-face)" stroke="#d3bd96" stroke-width=".55"/>
      <path d="${front}" fill="url(#aggregate)" opacity=".68"/>
      <path d="M${dx>0?x+width:x} ${top}l${dx} -23v${height} l${-dx} 23Z" fill="url(#stone-side)" stroke="#a7916e" stroke-width=".5"/>
      <path d="M${x} ${top}h${width}l${dx} -23h-${width}Z" fill="#c6b697" stroke="#e6d5ad" stroke-width=".6"/>
      <path d="M${x+4} ${top-3}h${width-5}l${dx*.73} -17h-${width-5}Z" fill="none" stroke="#6b5e49" stroke-width=".6" opacity=".65"/>
      <path d="M${x+5} ${top+7}v${Math.max(1,height-12)} M${x+width-5} ${top+7}v${Math.max(1,height-12)}" stroke="#c9bc9e" stroke-width="1" opacity=".45"/>
      ${Array.from({length:Math.floor(height/31)},(_,k)=>`<path d="M${x+1} ${y-32-k*31}h${width-2}" stroke="#544b3e" stroke-width=".65" opacity=".35"/>`).join('')}
      <path d="M${x+8} ${top+15}h${width-16}v3h-${width-16}Z" fill="${project.color}"/>
      <path d="M${x+8} ${y-45}h${width-16}v28h-${width-16}Z" fill="#37332b" opacity=".85"/>
      <text x="${x+width/2}" y="${y-26}" fill="#f3debc" text-anchor="middle" font-family="monospace" font-size="12">${escape(project.earliest.date.slice(0,4))}</text>
      ${isActive ? `<path d="${front}" stroke="#f1bc86" stroke-width="1.7" fill="none"/>` : ''}
      <text x="${x+width/2}" y="441" fill="#efe6d3" text-anchor="middle" font-family="Georgia, serif" font-size="14">${escape(project.short)}</text>
      <text x="${x+width/2}" y="462" fill="${project.color}" text-anchor="middle" font-family="monospace" font-size="10">${escape(elapsedText(project.earliest.date,today))}</text>
    </g>`;
  }).join('')}
  </svg>`;
}
