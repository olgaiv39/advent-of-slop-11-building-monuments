import { age, monumentHeight, projects } from './data';
import { escape, l, number } from './locale';
import { skyline } from './skyline';

export const elapsedText = (date:string, today:Date) => {
  const {years,months,approximate} = age(date,today);
  const approx = approximate && date.length===4 ? l('ok. ','approx. ') : approximate ? '≈ ' : '';
  return approx + number(years) + l(' l.',' yr') + (date.length > 4 ? ' ' + number(months) + l(' mies.',' mo') : '');
};
export const heightExplanation = () => l(
  'Wysokość każdej kolumny odpowiada czasowi, który upłynął od pierwszej udokumentowanej zapowiedzi inwestycji. Nie jest to miara opóźnienia.',
  'Each column represents the time since a project’s first documented announcement. It is not a measure of construction delay.',
);

const grain = Array.from({length:190},(_,i) => {
  const x = (19*i*i+71*i+9)%157;
  const y = (11*i*i+97*i+13)%181;
  const r = i%13===0 ? 1.15 : i%2===0 ? .46 : .23;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${i%3===0 ? '#f5ead2' : '#31291f'}" opacity="${i%2===0 ? '.37' : '.22'}"/>`;
}).join('');

export function sculpture(today:Date, selected:string, compared:string, reverse:boolean, interactive:boolean, animate:boolean, showSkyline=false) {
  const ordered = reverse ? [...projects].reverse() : projects;
  const depthX = reverse ? -28 : 28;
  const base = 363;
  const description = l('Pięć betonowych kolumn. Ich wysokości wynikają z czasu od pierwszych udokumentowanych zapowiedzi.','Five concrete columns. Their heights are based on time since the first documented announcements.');
  const backdrop = showSkyline ? l(' W tle Pałac Kultury i Nauki, Varso Tower, Warsaw Spire i most Świętokrzyski.',' Behind them are the Palace of Culture and Science, Varso Tower, Warsaw Spire and Świętokrzyski Bridge.') : '';
  const label = escape(description+backdrop);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="sculpture" viewBox="0 0 760 495" role="${interactive ? 'group':'img'}" aria-label="${label}">
  <defs>
    <radialGradient id="exhibit-light" cx=".35" cy=".40" r=".72"><stop stop-color="#565246"/><stop offset=".58" stop-color="#393b32"/><stop offset="1" stop-color="#232620"/></radialGradient>
    <linearGradient id="floor-light" x2="0" y2="1"><stop stop-color="#383b32"/><stop offset="1" stop-color="#20231f"/></linearGradient>
    <linearGradient id="stone-face" x1="0" x2="1" y1="0" y2=".6"><stop stop-color="#f0e2c6"/><stop offset=".32" stop-color="#dacbb0"/><stop offset=".78" stop-color="#a79a83"/><stop offset="1" stop-color="#90846f"/></linearGradient>
    <linearGradient id="stone-side" x2="1" y2=".65"><stop stop-color="#827563"/><stop offset=".48" stop-color="#5a5145"/><stop offset="1" stop-color="#393630"/></linearGradient>
    <linearGradient id="stone-top" x2=".82" y2=".9"><stop stop-color="#f1e4c9"/><stop offset=".55" stop-color="#d6c6a8"/><stop offset="1" stop-color="#ae9f83"/></linearGradient>
    <linearGradient id="plinth-edge" x2=".63" y2="1"><stop stop-color="#b0a48d"/><stop offset=".17" stop-color="#817766"/><stop offset="1" stop-color="#4f4b40"/></linearGradient>
    <linearGradient id="plinth-top" x2=".2" y2="1"><stop stop-color="#6b6353"/><stop offset="1" stop-color="#9d8e74"/></linearGradient>
    <linearGradient id="plinth-side" x2=".88" y2="1"><stop stop-color="#686054"/><stop offset="1" stop-color="#36362d"/></linearGradient>
    <linearGradient id="base-occlusion" x2="0" y2="1"><stop stop-color="#28241c" stop-opacity="0"/><stop offset=".8" stop-color="#29241a" stop-opacity=".21"/><stop offset="1" stop-color="#221e16" stop-opacity=".43"/></linearGradient>
    <linearGradient id="cast-shadow" x2="1" y2="0"><stop stop-color="#171911" stop-opacity=".82"/><stop offset="1" stop-color="#1b1b16" stop-opacity=".10"/></linearGradient>
    <linearGradient id="brass" x2=".93" y2=".72"><stop stop-color="#90704e"/><stop offset=".30" stop-color="#bda37b"/><stop offset=".53" stop-color="#ead3a1"/><stop offset=".78" stop-color="#af8b60"/><stop offset="1" stop-color="#856644"/></linearGradient>
    <pattern id="concrete-grain" width="157" height="181" patternUnits="userSpaceOnUse">${grain}</pattern>
    <filter id="soft-shadow" x="-.18" y="-.45" width="1.4" height="1.9" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3.3"/></filter>
  </defs>
  <rect width="760" height="495" fill="url(#exhibit-light)"/>
  ${showSkyline ? skyline : '<path d="M0 215 Q335 158 760 201 M0 261 Q321 211 760 241" fill="none" stroke="#b6a48b" opacity=".06"/>'}
  <path d="M0 315 L760 307 V495H0Z" fill="url(#floor-light)"/>
  <g stroke="#b4a287" opacity=".14" stroke-width=".65">
    <path d="M0 320l760-10 M0 346l760-12 M0 379l760-14 M0 426l760-17 M0 482l760-22"/>
    ${Array.from({length:12},(_,i)=>`<path d="M${77+i*55} 310 L${(i-3)*111} 495"/>`).join('')}
  </g>
  <path d="M38 403L623 414 746 367 750 403 675 459 72 453Z" fill="#171912" filter="url(#soft-shadow)" opacity=".75"/>
  <path d="M48 397L649 397 713 344 115 344Z" fill="url(#plinth-top)" stroke="#b1a183" stroke-width=".8"/>
  <path d="M48 397H649V427H48Z" fill="url(#plinth-edge)" stroke="#978b73" stroke-width=".7"/>
  <path d="M649 397L713 344V373L649 427Z" fill="url(#plinth-side)" stroke="#8e816b" stroke-width=".7"/>
  <path d="M48 397L649 397 713 344 115 344Z M48 397H649V427H48Z M649 397L713 344V373L649 427Z" fill="url(#concrete-grain)" opacity=".53"/>
  <path d="M45 427H651l62-51 8 4-68 55H45Z" fill="#33362d" stroke="#2b2c23"/>
  <path d="M51 399H647L711 346 M50 424H647" stroke="#d4c199" stroke-width=".75" fill="none" opacity=".66"/>
  <g fill="#c3bba4" font-family="monospace" font-size="9" opacity=".75">
    ${[5,10,15,20].map(year => `<path d="M42 ${base-year*14}h12" stroke="#a89b83" stroke-width=".8"/><text x="35" y="${base+3-year*14}" text-anchor="end">${year}</text>`).join('')}
  </g>
  ${ordered.map((project,i) => {
    const x = 89+i*115, width = [64,67,61,65,58][i] ?? 64;
    const h = monumentHeight(project.earliest.date,today)*14;
    const top = base-h;
    const onRight = depthX>0;
    const sideX = onRight ? x+width : x;
    const active = selected === project.id || compared === project.id;
    const front = `M${x} ${top}h${width}V${base}H${x}Z`;
    const side = `M${sideX} ${top}l${depthX} -21v${h}l${-depthX} 21Z`;
    const cap = `M${x} ${top}h${width}l${depthX} -21h-${width}Z`;
    const date = project.earliest.date.slice(0,4);
    const actions = interactive ? `role="button" tabindex="0" aria-label="${escape(project.name+' · '+elapsedText(project.earliest.date,today))}" aria-pressed="${selected === project.id}" data-tower="${project.id}"` : 'aria-hidden="true"';
    return `<g ${actions} class="tower${active ? ' tower-active':''}${animate ? ' rising':''}" style="--column-delay:${i*105}ms" data-height="${h}">
      <path d="M${x-4} ${base+5}h${width+7}l${h*.24+13} -30h-${width-5}Z" fill="url(#cast-shadow)" filter="url(#soft-shadow)" opacity=".71"/>
      <path d="M${x-2} ${base+1}h${width+4}l${depthX} -20h-${width+2}Z" fill="#231f16" opacity=".55"/>
      <path d="${side}" fill="url(#stone-side)" stroke="#746754" stroke-width=".55"/>
      <path d="${front}" fill="url(#stone-face)" stroke="#b8aa8a" stroke-width=".60"/>
      <path d="${cap}" fill="url(#stone-top)" stroke="#e1cfad" stroke-width=".65"/>
      <path d="${side} ${front} ${cap}" fill="url(#concrete-grain)" opacity=".66"/>
      <path d="${front}" fill="url(#base-occlusion)"/>
      <path d="M${x+1} ${top+1}h${width-2} M${x+1} ${top+2}V${base-2}" stroke="#f6e8c8" opacity=".52" stroke-width=".72"/>
      <path d="M${x+4} ${top-3}h${width-8}l${depthX*.74} -15h-${width-8}Z" fill="none" stroke="#796b58" stroke-width=".62" opacity=".55"/>
      <path d="M${x+5} ${base-13}h${width-10}" stroke="#d5c3a0" opacity=".53" stroke-width=".62"/>
      ${[.35,.67].map(f=>`<path d="M${x+1} ${base-h*f}h${width-2}" stroke="#584839" stroke-width=".70" opacity=".36"/>`).join('')}
      <rect x="${x+7}" y="${top+11}" width="${width-14}" height="5" rx=".8" fill="#76654e"/>
      <rect x="${x+8}" y="${top+11.5}" width="${width-16}" height="3.5" rx=".65" fill="url(#brass)"/>
      <path d="M${x+10} ${top+13.3}h${width-20}" stroke="${project.color}" stroke-width="1.28"/>
      <circle cx="${x+9.5}" cy="${top+13.45}" r=".72" fill="#6b5640"/><circle cx="${x+width-9.5}" cy="${top+13.45}" r=".72" fill="#6b5640"/>
      <rect x="${x+7}" y="${base-54}" width="${width-14}" height="31" rx="1" fill="#a89b82" fill-opacity=".29" stroke="#76674e" stroke-opacity=".68" stroke-width=".56"/>
      <path d="M${x+8} ${base-23}h${width-16}" stroke="#ded0ac" opacity=".78" stroke-width=".57"/>
      <text x="${x+width/2+.38}" y="${base-32+.65}" fill="#f3e5c7" opacity=".7" text-anchor="middle" font-family="monospace" font-size="18" letter-spacing=".15">${date}</text>
      <text x="${x+width/2}" y="${base-32}" fill="#433c31" text-anchor="middle" font-family="monospace" font-size="18" letter-spacing=".15">${date}</text>
      <path class="tower-light" d="${front}" stroke="#ffdaa3" stroke-width="${active ? 1.4 : 1.3}" fill="none" opacity="${active ? .85 : 0}"/>
      <text x="${x+width/2}" y="456" fill="#f4ebd8" text-anchor="middle" font-family="Georgia, serif" font-size="16">${escape(project.short)}</text>
      <text x="${x+width/2}" y="477" fill="#d5bd98" text-anchor="middle" font-family="monospace" font-size="11.5">${escape(elapsedText(project.earliest.date,today))}</text>
    </g>`;
  }).join('')}
  </svg>`;
}
