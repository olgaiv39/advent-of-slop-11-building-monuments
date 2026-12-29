import './style.css';
import { commute, getProject, projects, sources, verified, type Fact, type Milestone, type Project, type SourceId } from './data';
import { dateText, escape, l, lang, localLink, names, number, tx, useLanguage } from './locale';
import { clearMapFilters, district, layers, mapLegend, mountMap, projectFilter, setMapFilter, visibleProjects } from './map';
import { elapsedText, heightExplanation, sculpture } from './monument';

const app = document.querySelector<HTMLElement>('#app')!;
const today = new Date();
const nav = ['map','monument','timeline','passenger','sources'] as const;
const official = 'https://advent-of-slop.quesma.com/day/11/';
const issues = 'https://github.com/olgaiv39/advent-of-slop-11-building-monuments/issues/new';
const districts = [...new Set(projects.flatMap(p=>p.districts))].sort();
let chosen = projects[0]!.id, compared = '', reverse = false, replay = false, expandedMonument = false;
let timelineProject = '', timelineKind = '', timelineYear = '';
let mapDispose: (()=>void) | undefined;
let currentPage = '';
let currentItem = '';
const inputs = {current:45,future:35,days:5,weeks:46};

const title = () => l('Warszawa czeka.','Warsaw Is Waiting.');
const subtitle = () => l('Interaktywny pomnik cierpliwości warszawskich pasażerów.','An interactive monument to the patience of Warsaw commuters.');
const dateStamp = () => dateText(verified);
const stage = (project:Project) => tx(names[project.stage]);
const record = (id:SourceId) => sources[id];
const source = (id:SourceId, full=false) => `<a class="source" href="${record(id).url}" target="_blank" rel="noopener noreferrer" aria-label="${escape(l('Źródło: ','Source: ')+tx(record(id).name))}">${full ? escape(tx(record(id).name)) : l('Źródło','Source')} <span aria-hidden="true">↗</span></a>`;
const facts = (value:Fact | undefined) => value ? `${escape(tx(value.text))} ${source(value.source)}` : `<span class="unknown">${l('Nie ustalono w zweryfikowanych źródłach.','Unavailable in the verified sources.')}</span>`;
const dossier = (id:string) => `#/project/${id}`;
const mapLink = (id:string) => `#/map/${id}`;
const action = (label:string,dest:string,quiet=false) => `<a class="${quiet ? 'quiet':'primary'}" href="${dest}">${escape(label)} <span aria-hidden="true">↗</span></a>`;
const button = (id:string,label:string,quiet=false) => `<button class="${quiet ? 'quiet':'primary'}" type="button" data-action="${id}">${escape(label)}</button>`;
const statusLabel = () => l('Stan udokumentowany','Documented stage');
const waitLabel = () => l('Czas od zapowiedzi','Time since announcement');
const viewDossier = () => l('Otwórz dossier','Open dossier');
const focusMap = () => l('Pokaż na mapie','Locate on map');

function masthead(view:string) {
  return `<a class="skip" href="#content" data-action="skip">${l('Przejdź do treści','Skip to content')}</a><header class="masthead">
    <div class="shell mast-inner"><a class="brand" href="#/" aria-label="${tx(names.home)}"><span class="brand-icon" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><strong>${l('WARSZAWA CZEKA','WARSAW IS WAITING')}</strong></a>
    <nav aria-label="${l('Nawigacja główna','Main navigation')}">${nav.map(key=>`<a href="#/${key}"${view===key || (view==='project' && key==='map') ? ' aria-current="page"':''}>${key==='passenger' ? l('Dojazdy','Commute') : key==='sources' ? l('Źródła','Sources') : tx(names[key])}</a>`).join('')}</nav>
    <div class="language" role="group" aria-label="${l('Język','Language')}"><button type="button" data-lang="pl" aria-pressed="${lang==='pl'}" aria-label="Polski" lang="pl">PL</button><button type="button" data-lang="en" aria-pressed="${lang==='en'}" aria-label="English" lang="en">EN</button></div></div>
  </header>`;
}
function footer() {
  return `<footer class="footer"><div class="shell"><span>${title()} <small>${l('Niezależna publikacja','Independent publication')}</small></span><a href="${official}" target="_blank" rel="noopener noreferrer">Advent of AI Slop · ${l('dzień 11','Day 11')} ↗</a><a href="#/sources">${tx(names.sources)} ↗</a></div></footer>`;
}
const headline = (label:string, main:string, intro:string) => `<div class="page-head"><p class="eyebrow"><span></span>${escape(label)}</p><h1 id="page-title" tabindex="-1">${escape(main)}</h1><p class="lede">${escape(intro)}</p></div>`;
const projectChip = (p:Project) => `<span class="project-chip" style="--project-color:${p.color}"><b></b>${tx(names[p.type])}</span>`;
function projectRows() {
  return projects.map((p,i)=>`<a href="${dossier(p.id)}" class="project-row" style="--project-color:${p.color}"><span class="row-index">${String(i+1).padStart(2,'0')}</span><strong>${escape(p.name)}</strong><span>${p.districts.join(' / ')}</span><span>${escape(stage(p))}</span><span class="row-arrow" aria-hidden="true">↗</span></a>`).join('');
}
function home() {
  return `<section class="cover"><div class="shell hero-layout">
    <div class="hero-copy"><p class="eyebrow"><span></span>${l('Obserwatorium transportu publicznego','Public transport observatory')}</p>
    <h1 id="page-title" tabindex="-1">${l('Warszawa<br>czeka.','Warsaw Is<br>Waiting.')}</h1>
    <p class="hero-line">${l('Niektóre podróże zaczynają się na długo przed otwarciem pierwszego przystanku.','Some journeys begin long before the first stop opens.')}</p>
    <div class="actions">${action(l('Otwórz mapę','Explore the map'),'#/map')}${action(l('Zobacz pomnik','View the monument'),'#/monument',true)}</div></div>
    <figure class="hero-art"><div class="figure-head"><span>${l('Pomnik cierpliwości','Monument to patience')}</span><span>${l('Skala · lata','Scale · years')}</span></div>
    ${sculpture(today,'','',false,false,false,true)}
    <figcaption><span>${l('Od pierwszych publicznych zapowiedzi','Since the first public announcements')}</span><span>${l('Stan źródeł','Sources checked')} · ${dateStamp()}</span></figcaption></figure>
  </div></section>
  <section class="entry-intro shell"><div><p class="eyebrow"><span></span>${l('Pięć inwestycji','Five projects')}</p><h2>${l('Miasto w przygotowaniu','A city in the making')}</h2></div>
    <div><p>${subtitle()} ${l('Niezależny atlas śledzi warszawskie inwestycje na podstawie publicznych dokumentów. Każda wyższa kolumna oznacza dłuższą historię zapowiedzi.','This independent atlas follows Warsaw’s projects through their public records. A taller column marks a longer public history.')}</p><a href="#/sources">${l('Jak czytać dane','How to read the data')} ↗</a></div></section>
  <section class="shell entry-projects" aria-label="${l('Inwestycje','Projects')}">${projectRows()}</section>`;
}
const option = (value:string,label:string,current:string) => `<option value="${escape(value)}"${value===current?' selected':''}>${escape(label)}</option>`;
const filters = (id:string,label:string,options:string) => `<label class="filter">${escape(label)}<select id="${id}">${options}</select></label>`;
const all = () => l('Wszystkie','All');
const projectFilterOptions = (value:string)=>option('',all(),value)+projects.map(p=>option(p.id,p.name,value)).join('');
function mapPage(project:Project|undefined) {
  const layerCopy = [
    ['existing',l('Sieć czynna','Existing network')],
    ['planned',l('Plany i projekty','Proposals and design')],
    ['construction',l('Budowa','Construction')],
    ['alternative',l('Dawne warianty','Historical options')],
    ['revisions',l('Zmiany terminów','Schedule changes')],
  ] as const;
  const eligible = visibleProjects();
  return `<section class="shell page map-page">${headline(l('Atlas Warszawy','Warsaw atlas'),l('Miasto na mapie','The city on the map'),l('Pięć inwestycji na tle działającej sieci. Wybierz przebieg lub nazwę, aby otworzyć kartę projektu.','Five projects in the context of the working network. Select an alignment or a name to open its project card.'))}
    <div class="filters">${filters('district',l('Dzielnica','District'),option('',all(),district)+districts.map(d=>option(d,d,district)).join(''))}
    ${filters('map-project',l('Inwestycja','Project'),projectFilterOptions(projectFilter))}</div>
    <div class="map-layout"><div><div class="map-frame ${layers.existing?'':'no-existing'}" id="map-host">
      <svg class="map-canvas" tabindex="0" role="group" aria-label="${l('Mapa Warszawy. Przesuwaj strzałkami, przybliżaj klawiszami plus i minus.','Map of Warsaw. Pan with the arrow keys and zoom with plus and minus.')}"><defs><pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M56 0H0V56" fill="none" stroke="#cbc5b6" stroke-width=".6"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/><g class="positions"><g class="ground"></g></g><g class="route-features"></g><g class="place-labels" pointer-events="none"></g></svg>
      <span class="north" title="${l('Północ','North')}">↑ <span>N</span></span><div class="map-actions">
      <button type="button" data-map="in" aria-label="${l('Przybliż','Zoom in')}">+</button><button type="button" data-map="out" aria-label="${l('Oddal','Zoom out')}">−</button><button type="button" data-map="reset" aria-label="${l('Widok początkowy','Reset map view')}">↺</button></div>
      <span class="map-scale"></span><a class="map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap ${l('i współtwórcy','contributors')}</a><p class="map-notice" hidden><span role="status"></span> <button type="button" class="quiet" data-map="retry">${l('Wczytaj mapę ponownie','Retry map')}</button></p>
    </div>${mapLegend()}<p class="small map-note">${l('Geometria projektów jest orientacyjna, a przy braku danych pokazano jedynie udokumentowany fragment lub punkt. Na mapie nie zaznaczono żadnej z pięciu inwestycji jako budowanej.','Project geometries are indicative. Where evidence is incomplete, only documented sections or locations are shown. None of the five projects is marked as under construction.')}</p></div>
    <aside class="map-side" aria-label="${l('Warstwy i inwestycje','Layers and projects')}">
    <fieldset><legend>${l('Warstwy mapy','Map layers')}</legend><div class="layer-list">${layerCopy.map(([key,label])=>`<label><input type="checkbox" data-layer="${key}"${layers[key]?' checked':''}>${label}</label>`).join('')}</div></fieldset>
    ${project && eligible.includes(project) ? `<section class="map-selection" style="--project-color:${project.color}">${projectChip(project)}<h2>${escape(project.name)}</h2><p>${facts(project.route)}</p><p><strong>${stage(project)}</strong> ${source(project.status.source)}</p>${action(viewDossier(),dossier(project.id))}</section>`:''}
    <nav class="mini-projects" aria-label="${l('Wybierz inwestycję','Select a project')}">${eligible.map(p=>`<a href="${mapLink(p.id)}" style="--project-color:${p.color}"${p.id===project?.id?' aria-current="true"':''}><i></i><span>${p.name}</span><span aria-hidden="true">↗</span></a>`).join('') || `<p>${l('Brak inwestycji dla wybranych filtrów.','No projects match these filters.')}</p><button class="quiet" type="button" data-action="clear-map">${l('Wyczyść filtry','Clear filters')}</button>`}</nav>
    </aside></div></section>`;
}
function eventRow(p:Project,event:Milestone, showProject:boolean) {
  return `<li class="event ${event.kind}" style="--project-color:${p.color}"><time datetime="${event.date}">${dateText(event.date)}</time><div>
    <span class="event-kind">${tx(names[event.kind])}</span>${showProject ? `<h3><a href="${dossier(p.id)}">${p.name}</a></h3>`:''}
    <p>${facts(event)}</p>${event.target?`<p class="target"><span aria-hidden="true">↳</span> ${escape(tx(event.target))}</p>`:''}</div></li>`;
}
function projectPage(p:Project) {
  const rows:[string,Fact|undefined][]=[
    [l('Przebieg','Alignment'),p.route],[l('Długość','Length'),p.length],[l('Przystanki i węzły','Stops and interchanges'),p.stops],
    [l('Koszt przygotowań','Preparation cost'),p.cost],[l('Szacunek inwestycji','Project estimate'),p.estimate],[l('Co zyskują pasażerowie','Passenger benefits'),p.benefit],
  ];
  return `<article class="shell page dossier" style="--project-color:${p.color}">
    ${headline(l('Dossier inwestycji','Project dossier'),p.name,p.districts.join(' / '))}
    <div class="dossier-layout"><div>
    <section class="dossier-copy"><h2>${l('Zakres inwestycji','Project scope')}</h2><p>${facts(p.scope)}</p><dl class="facts">${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${facts(value)}</dd></div>`).join('')}</dl></section>
    <section class="dossier-copy"><h2>${l('Od zapowiedzi do decyzji','From announcement to decision')}</h2><ol class="events">${[p.earliest,...p.milestones].map(event=>eventRow(p,event,false)).join('')}</ol></section>
    <section class="dossier-copy"><h2>${l('Warunki i ograniczenia','Conditions and constraints')}</h2>${p.warnings.map(value=>`<p>${facts(value)}</p>`).join('')}</section>
    </div><aside class="dossier-status"><div class="status-card">${projectChip(p)}<p class="eyebrow">${waitLabel()}</p><strong class="metric">${elapsedText(p.earliest.date,today)}</strong><p>${l('Pierwszy zapis','First record')} · ${dateText(p.earliest.date)} ${source(p.earliest.source)}</p>
    <p class="small">${tx(names[p.confidence])}</p><hr><h2>${statusLabel()}</h2><p>${facts(p.status)}</p><h2>${l('Najnowszy harmonogram','Latest schedule')}</h2><p>${facts(p.current)}</p>${p.administrative ? `<h2>${l('Etap administracyjny','Administrative milestone')}</h2><p>${facts(p.administrative)}</p>`:''}
    <p class="small">${l('Weryfikacja źródeł','Sources checked')} · ${dateStamp()}</p><div class="actions">${action(focusMap(),mapLink(p.id))}${button('export',l('Pobierz plakat PNG','Download PNG poster'),true)}${button('share-project',l('Kopiuj link do dossier','Copy dossier link'),true)}</div><p role="status" id="feedback"></p></div></aside></div>
  </article>`;
}
function timeline() {
  const events = projects.flatMap(p=>[p.earliest,...p.milestones].map(event=>({p,event}))).sort((a,b)=>a.event.date.localeCompare(b.event.date));
  const kinds = [...new Set(events.map(({event})=>event.kind))];
  const years = [...new Set(events.map(({event})=>event.date.slice(0,4)))];
  const filtered = events.filter(({p,event})=>(!timelineProject || timelineProject===p.id) && (!timelineKind || timelineKind===event.kind) && (!timelineYear || event.date.startsWith(timelineYear)));
  return `<section class="shell page">${headline(l('Kalendarium','Chronology'),l('Czas zapisany w dokumentach','Time in the public record'),l('Porównaj daty publikacji, zawarcia umów i otwarć. Wcięte daty oznaczają cele podawane w danym momencie.','Compare publication, contract and opening dates. Indented dates show targets that were reported at the time.'))}
    <div class="filters">${filters('timeline-project',l('Inwestycja','Project'),projectFilterOptions(timelineProject))}
    ${filters('timeline-kind',l('Rodzaj zdarzenia','Event type'),option('',all(),timelineKind)+kinds.map(k=>option(k,tx(names[k]),timelineKind)).join(''))}
    ${filters('timeline-year',l('Rok zdarzenia','Event year'),option('',all(),timelineYear)+years.map(y=>option(y,y,timelineYear)).join(''))}</div>
    <p class="small" role="status">${number(filtered.length)} ${l('· zapisów w zestawieniu','· records in view')}</p>
    <ol class="events timeline-events">${filtered.map(({p,event})=>eventRow(p,event,true)).join('')}</ol>
    ${filtered.length ? '' : `<p>${l('Brak zapisów dla wybranych filtrów.','No records match these filters.')}</p>`}</section>`;
}

function monument() {
  const p = getProject(chosen) ?? projects[0]!;
  const compare = getProject(compared);
  const card = (item:Project) => `<section class="monument-card" style="--project-color:${item.color}">${projectChip(item)}<h2>${item.name}</h2><div class="monument-value"><strong class="metric">${elapsedText(item.earliest.date,today)}</strong><span>${waitLabel()}</span></div>
    <p>${dateText(item.earliest.date)} · ${tx(names[item.confidence])} ${source(item.earliest.source)}</p>
    <p>${stage(item)} ${source(item.status.source)}</p><div class="actions">${action(viewDossier(),dossier(item.id))}${action(focusMap(),mapLink(item.id),true)}</div></section>`;
  return `<section class="page exhibit"><div class="shell">${headline(l('Instalacja','Installation'),l('Pomnik cierpliwości','Monument to patience'),heightExplanation())}
    <div class="monument-tools"><div class="actions">${button('angle',reverse?l('Widok pierwotny','Original angle'):l('Drugi punkt widzenia','Alternate angle'),true)}${button('replay',l('Odtwórz budowę','Replay construction'),true)}</div>
    ${filters('compare',l('Porównaj z','Compare with'),option('',l('Bez porównania','No comparison'),compared)+projects.filter(item=>item.id!==p.id).map(item=>option(item.id,item.name,compared)).join(''))}</div>
    <button class="quiet expand-monument" type="button" aria-controls="sculpture-viewport" aria-expanded="${expandedMonument}" data-action="expand">${expandedMonument ? l('Zmniejsz widok','Return to overview') : l('Powiększ pomnik','Expand the monument')}</button>
    <figure class="monument-figure"><div class="figure-head"><span>${l('Kolumny według pierwszej zapowiedzi','Columns by initial announcement')}</span><span>${l('Skala · 14 jednostek na rok','Scale · 14 units per year')}</span></div>
    <div class="sculpture-viewport${expandedMonument?' is-expanded':''}" id="sculpture-viewport"${expandedMonument?' tabindex="0" role="region" aria-label="'+l('Powiększony pomnik, przewijany w poziomie','Expanded monument, scroll horizontally')+'"':''}>
    ${sculpture(today,p.id,compared,reverse,true,replay)}</div><figcaption>${expandedMonument?l('Przesuń obraz, aby zobaczyć wszystkie kolumny.','Scroll sideways to see every column.'):l('Wybierz kolumnę lub nazwę poniżej.','Select a column or a project name below.')}</figcaption></figure>
    <div class="tower-list" role="group" aria-label="${l('Wybierz kolumnę','Choose a column')}">${projects.map(item=>`<button type="button" aria-pressed="${item.id===p.id}" style="--project-color:${item.color}" data-tower="${item.id}"><span>${item.short}</span><small>${item.earliest.date.slice(0,4)} · ${elapsedText(item.earliest.date,today)}</small></button>`).join('')}</div>
    <div class="monument-detail">${card(p)}${compare ? card(compare):''}</div>
    ${button('export',l('Pobierz plakat PNG','Download PNG poster'),true)}<p role="status" id="feedback"></p></div></section>`;
}
function commuteNumbers() {
  const labels = [
    l('minut dziennie','minutes per day'),l('godzin na miesiąc','hours per month'),
    l('godzin w roku','hours per year'),l('ośmiogodzinnych dni','eight-hour workdays'),
  ];
  return commute(inputs.current,inputs.future,inputs.days,inputs.weeks).map((value,index)=>`<div><strong>${number(value,1)}</strong><span>${labels[index]}</span></div>`).join('');
}
function passenger() {
  const fields = [
    ['current',l('Obecnie w jedną stronę (min)','Current one-way journey (min)'),0,240],
    ['future',l('Hipotetycznie w jedną stronę (min)','Hypothetical one-way journey (min)'),0,240],
    ['days',l('Dni dojazdu w tygodniu','Commuting days per week'),0,7],
    ['weeks',l('Tygodnie dojazdu w roku','Commuting weeks per year'),0,52],
  ] as const;
  return `<section class="shell page">${headline(l('Perspektywa pasażera','Passenger perspective'),l('Ile znaczy kilka minut?','What are a few minutes worth?'),l('Porównaj dwa czasy dojazdu według własnych założeń. To scenariusz hipotetyczny, niezależny od prognoz transportowych.','Compare two commute times under your own assumptions. This is a hypothetical scenario, independent of transport forecasts.'))}
    <div class="calculator"><form class="commute-fields">${fields.map(([id,label,min,max])=>`<label>${label}<input type="number" step="1" min="${min}" max="${max}" value="${inputs[id]}" name="${id}" data-commute="${id}"></label>`).join('')}</form>
    <div><p class="eyebrow">${l('Różnica w obie strony','Difference for a round trip')}</p><div id="commute-result" class="commute-result" aria-live="polite">${commuteNumbers()}</div>
    <p class="small">${l('Miesiąc = 1/12 roku. Wartość ujemna oznacza dłuższy dojazd w nowym scenariuszu. Dwa przejazdy w dniu dojazdu.','A month is one twelfth of a year. Negative values mean a longer journey in the hypothetical scenario. Two trips are counted per commuting day.')}</p></div></div></section>`;
}
function methods() {
  const paragraphs = [
    [l('Hierarchia źródeł','Source hierarchy'),l('Najpierw sprawdzamy dokumenty miasta, dzielnic i operatorów. Relacje branżowe pomagają odtworzyć dawne zapowiedzi lub kontekst bieżący. Źródło retrospektywne oznacza późniejsze potwierdzenie istnienia zapowiedzi. Nie znamy wszystkich wcześniejszych dokumentów.','We prioritise records from the city, districts and operators. Trade reporting helps recover older announcements or recent context. A retrospective source is later evidence of an announcement. Earlier records may still exist.')],
    [l('Co oznacza etap','What each stage means'),l('Zapowiedź, studium, projekt, decyzja środowiskowa, finansowanie, zamówienie, roboty i otwarcie to osobne zdarzenia. Wniosek lub zawarcie umowy na dokumentację nie dowodzi rozpoczęcia budowy. Cele odnotowujemy wraz z pierwotnym zakresem.','Announcements, studies, design, environmental approval, funding, procurement, works and opening are separate events. An application or design contract does not establish that construction has begun. Targets retain their original scope.')],
    [l('Skala pomnika','Monument scale'),l('Rok odpowiada 14 jednostkom pionowym rysunku. Dla pełnej daty liczymy zakończone miesiące kalendarzowe do bieżącej daty UTC. Jeżeli znany jest tylko miesiąc lub rok, wynik jest przybliżony. Czas na osi pomnika biegnie niezależnie od daty weryfikacji dokumentów.','One year equals 14 vertical drawing units. With an exact date, we count whole calendar months elapsed as of today in UTC. Month-only or year-only records give approximate results. The monument’s clock runs independently of the records’ verification date.')],
    [l('Geografia i ograniczenia','Geography and limitations'),l('Lokalny podkład pochodzi z OpenStreetMap (ODbL), z wyciągu Geofabrik dla Mazowsza. Pokazuje wybrane drogi, tereny zielone, Wisłę i infrastrukturę szynową. Projektowane przebiegi to opracowania orientacyjne oparte na opisach i publicznych schematach. Brakujące odcinki pomijamy. Nie pokazujemy granic działek, zatwierdzonej osi torów ani stanu ruchu na żywo.','The local basemap comes from OpenStreetMap (ODbL), using the Geofabrik extract for Mazowsze. It shows selected roads, green areas, the Wisła and rail infrastructure. Project alignments are indicative interpretations of public descriptions and diagrams. Unverified sections are omitted. The map does not show parcel boundaries, approved track centrelines or live service conditions.')],
    [l('Brakujące dane','Missing information'),l('Jeśli nie ma udokumentowanego terminu, kosztu lub położenia, wartość pozostaje nieustalona. Koszt studium lub projektu opisujemy oddzielnie od budżetu robót. Podane daty realizacji są założeniami źródeł, o ile nie dotyczą zakończonego zdarzenia.','Where a date, cost or location could not be documented, it is left unavailable. Study and design costs are reported separately from construction budgets. Delivery dates are source expectations unless they describe a completed event.')],
  ];
  return `<section class="shell page">${headline(l('Dokumentacja','Documentation'),tx(names.sources),l('Niezależna publikacja redakcyjna, bez powiązania z miastem ani operatorami.','An independent editorial publication unaffiliated with the city or its operators.'))}
    <p class="eyebrow">${l('Weryfikacja źródeł','Sources checked')} · ${dateStamp()}</p>
    <div class="method-grid">${paragraphs.map(([heading,body])=>`<section><h2>${heading}</h2><p>${body}</p></section>`).join('')}</div>
    <p>${l('Masz publiczny dokument, który uzupełnia dossier?','Have a public record that adds to a dossier?')} <a href="${issues}" target="_blank" rel="noopener noreferrer">${l('Zgłoś korektę w GitHub Issues','Suggest a correction on GitHub Issues')} ↗</a></p>
    <h2 class="bibliography-head">${l('Rejestr źródeł','Source register')}</h2><ul class="bibliography">${Object.entries(sources).map(([id,entry])=>`<li>${source(id as SourceId,true)}<span>${'date' in entry ? dateText(entry.date):l('Bez daty publikacji','No publication date')} · ${'primary' in entry && entry.primary ? l('Źródło pierwotne','Primary source') : id==='osm' ? l('Dane geograficzne','Geographic data'):l('Źródło wtórne','Secondary source')}</span></li>`).join('')}</ul></section>`;
}

function render(focus='', retainScroll=false) {
  const y=scrollY;
  const monumentX = document.getElementById('sculpture-viewport')?.scrollLeft ?? 0;
  const [view='', id=''] = location.hash.replace(/^#\/?/,'').split('/');
  const p=getProject(id);
  const requestedMap = view==='map' && !!p;
  const changingMap = requestedMap && (currentPage!=='map' || currentItem!==id);
  if(changingMap && p && !visibleProjects().includes(p)) clearMapFilters();
  mapDispose?.();
  mapDispose=undefined;
  const page = view==='project' && p ? projectPage(p) :
    view==='map'?mapPage(p):view==='timeline'?timeline():view==='monument'?monument():view==='passenger'?passenger():view==='sources'?methods():home();
  app.innerHTML = masthead(view) + `<main id="content">${page}</main>` + footer();
  const heading = document.querySelector('#page-title')?.textContent?.trim().replace(/\s+/g,' ');
  document.title = view && heading ? `${heading} · ${title().slice(0,-1)}` : title().slice(0,-1);
  document.querySelector('meta[name="description"]')?.setAttribute('content',subtitle());
  const mapHost=document.getElementById('map-host');
  if(mapHost) mapDispose=mountMap(mapHost,p?.id ?? '',changingMap);
  if(retainScroll) {
    scrollTo(0,y);
    if(expandedMonument) document.getElementById('sculpture-viewport')?.scrollTo(monumentX,0);
  }
  else if(view==='map' && currentPage==='map') scrollTo(0,y);
  else scrollTo(0,0);
  if(focus) document.querySelector<HTMLElement>(focus)?.focus({preventScroll:true});
  currentPage=view; currentItem=id;
  replay=false;
}
const isCommuteKey=(key:string):key is keyof typeof inputs=>Object.hasOwn(inputs,key);
app.addEventListener('input',event=>{
  const field=event.target as HTMLInputElement;
  const key=field.dataset.commute;
  if(!key || !isCommuteKey(key) || !field.validity.valid || field.value==='') return;
  inputs[key]=field.valueAsNumber;
  const result=document.getElementById('commute-result');
  if(result) result.innerHTML=commuteNumbers();
});
app.addEventListener('submit',event=>event.preventDefault());
app.addEventListener('change',event=>{
  const field=event.target as HTMLInputElement | HTMLSelectElement;
  const layer = field.dataset.layer;
  if(layer && Object.hasOwn(layers,layer) && field instanceof HTMLInputElement) {
    layers[layer as keyof typeof layers] = field.checked;
    render(`[data-layer="${layer}"]`,true);return;
  }
  switch(field.id) {
    case 'district': setMapFilter('district',field.value);break;
    case 'map-project': setMapFilter('project',field.value);break;
    case 'timeline-project': timelineProject=field.value;break;
    case 'timeline-kind': timelineKind=field.value;break;
    case 'timeline-year': timelineYear=field.value;break;
    case 'compare': compared=field.value;break;
    default: {
      const key=field.dataset.commute;
      if(key && isCommuteKey(key) && (!field.validity.valid || field.value==='')) field.value=String(inputs[key]);
      return;
    }
  }
  render(`#${field.id}`,true);
});
function tower(id:string, target='button') {
  if(!getProject(id)) return;
  chosen=id;
  if(compared===id) compared='';
  render(`${target}[data-tower="${id}"]`,true);
}
app.addEventListener('keydown',event=>{
  const target=event.target as HTMLElement;
  if(target.matches('g[data-tower]') && (event.key==='Enter'||event.key===' ')) {
    event.preventDefault();
    tower(target.dataset.tower ?? '','g');
  }
});
app.addEventListener('click',async event=>{
  const el=(event.target as Element).closest<HTMLElement>('[data-lang], [data-tower], [data-action]');
  if(!el)return;
  const locale=el.dataset.lang;
  if (locale==='pl'||locale==='en') {useLanguage(locale);render(`[data-lang="${locale}"]`,true);return;}
  if(el.dataset.tower){tower(el.dataset.tower,el.tagName.toLowerCase());return;}
  const cmd=el.dataset.action;
  if(cmd==='skip'){event.preventDefault();document.getElementById('page-title')?.focus();return;}
  if(cmd==='angle') reverse=!reverse;
  else if(cmd==='replay') replay=true;
  else if(cmd==='expand') expandedMonument=!expandedMonument;
  else if(cmd==='clear-map') clearMapFilters();
  else if(cmd==='export'||cmd==='share-project') {
    const p=getProject(currentPage==='project' ? currentItem : chosen);
    const feedback=document.getElementById('feedback');
    if(!p||!feedback)return;
    try{
      el.setAttribute('disabled','');
      if(cmd==='share-project') await navigator.clipboard.writeText(localLink(dossier(p.id)));
      else {const {exportPoster}=await import('./poster');await exportPoster(p,today,reverse);}
      feedback.textContent=cmd==='share-project'?l('Link skopiowany.','Link copied.'):l('Plakat jest gotowy.','Poster ready.');
    }catch{feedback.textContent=l('Nie udało się wykonać tej czynności. Spróbuj ponownie.','This action could not be completed. Try again.');}
    finally{el.removeAttribute('disabled');}
    return;
  } else return;
  render(`[data-action="${cmd}"]`,true);
});
window.addEventListener('hashchange',()=>render('#page-title'));
render();
