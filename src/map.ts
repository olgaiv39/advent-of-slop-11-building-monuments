import { getProject, projects, type Text } from './data';
import { decodeGeoJSON, groundKinds, type Coord, type Feature, type MapData, type MapFile } from './geojson';
import { escape, l, number, tx } from './locale';

type Camera = {x:number;y:number;scale:number};
type MapLayers = {existing:boolean; planned:boolean; construction:boolean; alternative:boolean; revisions:boolean};
export const layers:MapLayers = {existing:true,planned:true,construction:true,alternative:false,revisions:true};
export let district = '';
export let projectFilter = '';
export function setMapFilter(which:'district'|'project', value:string) {
  if (which === 'district') district = value;
  else projectFilter = value;
}
export function clearMapFilters() { district = ''; projectFilter = ''; }
export const visibleProjects = () => projects.filter(p => (!district || p.districts.includes(district)) && (!projectFilter || projectFilter === p.id));

const projectCoord = ([lon,lat]:Coord):Coord => [(lon-20.900)*68000,(52.385-lat)*111000];
const [worldWidth, worldHeight] = projectCoord([21.148,52.187]);
const home:Camera = {x:8250,y:11750,scale:30};
const homeFor = (width:number):Camera => ({...home,scale:Math.min(43,Math.max(home.scale,11700/Math.max(1,width)))});
let camera = {...home};
let base:MapData = {features:[],complete:false};
let routesData:MapData = {features:[],complete:false};
let loading:Promise<void> | undefined;
const rounded = (n:number) => n.toFixed(1);
const point = (coord:Coord) => projectCoord(coord).map(rounded).join(' ');
const line = (coords:Coord[],close=false) => coords.map((coord,i) => (i ? 'L':'M') + point(coord)).join(' ') + (close ? 'Z':'');
function path(geometry:Feature['geometry']):string {
  switch(geometry.type) {
    case 'Point': return '';
    case 'LineString': return line(geometry.coordinates);
    case 'MultiLineString': return geometry.coordinates.map(coords=>line(coords)).join('');
    case 'Polygon': return geometry.coordinates.map(coords=>line(coords,true)).join('');
    case 'MultiPolygon': return geometry.coordinates.flatMap(polygon=>polygon.map(coords=>line(coords,true))).join('');
  }
}
let baseMarkup = '';
function caption(value:string|Text|undefined) { return !value ? '' : typeof value === 'string' ? value : tx(value); }
async function fetchGeo(file:MapFile, previous:MapData):Promise<MapData> {
  if (previous.complete) return previous;
  try {
    const response = await fetch(new URL(`./geo/${file}.geojson`,document.baseURI));
    if (response.ok) {
      const next = decodeGeoJSON(await response.json(),file);
      if (next.features.length) return next;
    }
  } catch { /* Keep usable features from the previous load. */ }
  return previous;
}
async function loadMap() {
  const [nextBase,nextRoutes] = await Promise.all([fetchGeo('basemap',base),fetchGeo('projects',routesData)]);
  if (nextBase!==base) {
    base = nextBase;
    baseMarkup = groundKinds.map(kind => base.features.filter(feature=>feature.properties.kind===kind).map(feature=>
      `<path class="ground-${kind}" d="${path(feature.geometry)}" fill-rule="evenodd" vector-effect="non-scaling-stroke"/>`).join('')).join('');
  }
  routesData = nextRoutes;
}

const routeHues:Record<string,string> = {
  modlinska:'#9b5032', zielona:'#3d7158', winnica:'#81632e', goclaw:'#97602a', m3:'#355f89',
};
// Label anchors lie on the water surface in the bundled OSM snapshot.
const labelOffsets:Record<string,[number,number]> = {
  'Winnica':[-10,16], 'Kondratowicza':[10,-10], 'Stadion Narodowy':[8,14],
  'Praga-Południe':[-4,-11], 'Gocław':[12,-9],
};
const vistulaAnchors:Coord[] = [[20.96335,52.299],[21.01115,52.260],[21.04069,52.235]];
const clamp = (value:number,min:number,max:number)=>Math.max(min,Math.min(value,max));
function fitRoute(id:string, width:number,height:number):Camera {
  let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity;
  for (const feature of routesData.features) {
    if (feature.properties.project!==id || feature.properties.kind==='alternative') continue;
    const g=feature.geometry;
    const parts=g.type==='Point'?[[g.coordinates]]:g.type==='LineString'?[g.coordinates]:g.type==='MultiLineString'?g.coordinates:[];
    for (const part of parts) for (const coord of part) {
      const [x,y]=projectCoord(coord);
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
  }
  if (left===Infinity) return {...home};
  return {x:(left+right)/2,y:(top+bottom)/2,scale:clamp(Math.max((right-left)/Math.max(120,width-140),(bottom-top)/Math.max(160,height-150),4),4,30)};
}

export function mapLegend() {
  return `<ul class="map-legend">
    <li><i class="swatch existing"></i>${l('Sieć czynna','Existing network')}</li><li><i class="swatch design"></i>${l('W projektowaniu · orientacyjnie','In design · indicative')}</li>
    <li><i class="swatch plan"></i>${l('Przygotowanie / propozycja','Preparation / proposal')}</li><li><i class="swatch construction"></i>${l('Budowa','Construction')}</li>
    <li><i class="swatch alternative"></i>${l('Wariant historyczny','Historical option')}</li><li><i class="swatch revision">◇</i>${l('Udokumentowana zmiana terminu','Documented schedule change')}</li></ul>`;
}

export function mountMap(host:HTMLElement, id:string, focus:boolean) {
  const svg = host.querySelector<SVGSVGElement>('svg')!;
  const scaleLabel = host.querySelector<HTMLElement>('.map-scale')!;
  const notice = host.querySelector<HTMLElement>('.map-notice')!;
  const message = notice.querySelector<HTMLElement>('[role=status]')!;
  const retry = notice.querySelector<HTMLButtonElement>('[data-map=retry]')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 1,height = 1, frame = 0, destroyed = false;
  const inOverview = !id && camera.x===home.x && camera.y===home.y;
  const controller = new AbortController();
  const options = {signal:controller.signal};
  const world = svg.querySelector<SVGGElement>('.positions')!;
  const text = svg.querySelector<SVGGElement>('.place-labels')!;
  const routes = svg.querySelector<SVGGElement>('.route-features')!;
  const ground = svg.querySelector<SVGGElement>('.ground')!;
  const allowed = new Set(visibleProjects().map(p=>p.id));
  function riverLabel() {
    if(!base.features.length) return '';
    for(const coord of vistulaAnchors) {
      const [x,y]=projectCoord(coord);
      const px=(x-camera.x)/camera.scale+width/2,py=(y-camera.y)/camera.scale+height/2;
      if(px>38 && px<width-38 && py>37 && py<height-34) {
        return `<text class="river-label" x="${rounded(px)}" y="${rounded(py)}" transform="rotate(58 ${rounded(px)} ${rounded(py)})">${l('Wisła','Vistula')}</text>`;
      }
    }
    return '';
  }
  const labels = () => base.features.filter(p=>p.geometry.type==='Point').flatMap(p=> {
    if (p.geometry.type !== 'Point') return [];
    const coord = projectCoord(p.geometry.coordinates);
    const kind = p.properties.kind;
    if (kind!=='place' && !layers.existing) return [];
    const name=caption(p.properties.name);
    const borough = ['Białołęka','Targówek','Bielany','Praga-Południe','Praga-Północ','Śródmieście','Żoliborz'].includes(name);
    const major = borough || ['Gocław','Winnica'].includes(name);
    if (!major && camera.scale > (kind==='place' ? 19 : 23) && !['Kondratowicza','Młociny','Stadion Narodowy','Warszawa Wschodnia','Warszawa Żerań'].includes(name)) return [];
    if (!major && camera.scale>10 && ['Warszawa Stadion','Praga','Saska Kępa'].includes(name)) return [];
    const x=(coord[0]-camera.x)/camera.scale+width/2,y=(coord[1]-camera.y)/camera.scale+height/2;
    if (x < -180 || x > width+10 || y < 0 || y > height+10) return [];
    const offset = Object.hasOwn(labelOffsets,name) ? labelOffsets[name] : undefined;
    const [labelX,labelY] = offset ?? (kind==='place' ? [0,0] : [7,-6]);
    return [`<g transform="translate(${rounded(x)} ${rounded(y)})" class="map-label ${kind}${borough?' borough':major?' major':''}">${kind==='place' ? '' : kind==='metro' ? '<rect x="-4" y="-4" width="8" height="8" rx="1.5"/><path d="M-2 2v-4l2 2 2-2v4" fill="none" stroke="#455962" stroke-width=".8"/>' : '<circle r="4"/><path d="M-2 -1h4m-4 2h4" fill="none" stroke="#626551" stroke-width=".7"/>'}<text x="${labelX}" y="${labelY}" text-anchor="${name==='Winnica'?'end':'start'}">${escape(name)}</text></g>`];
  }).join('');

  function renderRoutes() {
    const active = routesData.features.filter(p=>p.properties.project && allowed.has(p.properties.project));
    return active.slice().sort((a,b)=>Number(a.properties.project===id)-Number(b.properties.project===id)).map(p=>{
      const {project,kind} = p.properties;
      const item = getProject(project ?? '');
      if (!item || (kind==='alternative' ? !layers.alternative : kind==='context' ? !layers.existing : kind==='construction' ? !layers.construction : !layers.planned)) return '';
      const name = caption(p.properties.name) || item.name;
      const state = id ? item.id===id ? ' selected' : ' subdued' : '';
      const attr = `class="project-shape ${kind}${state}" style="--route:${routeHues[item.id] ?? item.color}"`;
      if(p.geometry.type==='Point') {
        const [x,y]=projectCoord(p.geometry.coordinates);
        const px=(x-camera.x)/camera.scale+width/2,py=(y-camera.y)/camera.scale+height/2;
        const showName = camera.scale < 14 || kind === 'environment';
        const marker = kind === 'environment' ? '<circle r="10"/><circle class="hub-core" r="5"/><path d="M-2 0h4m-2-2v4" stroke="#fff4e3" stroke-width="1"/>' : kind==='context' ? '<rect x="-3" y="-3" width="6" height="6"/>' : '<circle r="3.4"/>';
        return `<a href="#/map/${item.id}" aria-label="${escape(name)}" ${attr} transform="translate(${rounded(px)} ${rounded(py)})"><title>${escape(name)}</title>${marker}${showName ? `<text x="9" y="-8">${escape(name)}</text>`:''}</a>`;
      }
      const d = path(p.geometry);
      const transform = `translate(${width/2} ${height/2}) scale(${1/camera.scale}) translate(${-camera.x} ${-camera.y})`;
      const middle = p.geometry.type==='LineString' ? p.geometry.coordinates[Math.floor(p.geometry.coordinates.length/2)] : undefined;
      let marker = '';
      if (layers.revisions && item.revised && middle && kind!=='alternative') {
        const [x,y]=projectCoord(middle);
        marker = `<path class="revision-marker" d="M0 -5 5 0 0 5 -5 0Z" transform="translate(${rounded((x-camera.x)/camera.scale+width/2)} ${rounded((y-camera.y)/camera.scale+height/2)})"/>`;
      }
      return `<a href="#/map/${item.id}" aria-label="${escape(name)}" ${attr}><title>${escape(name)}</title><g transform="${transform}"><path class="route-halo" d="${d}" vector-effect="non-scaling-stroke"/><path class="route-area" d="${d}" vector-effect="non-scaling-stroke"/><path class="route-line" d="${d}" vector-effect="non-scaling-stroke"/></g>${marker}</a>`;
    }).join('');
  }

  function draw() {
    const transform = `translate(${width/2} ${height/2}) scale(${1/camera.scale}) translate(${-camera.x} ${-camera.y})`;
    world.setAttribute('transform',transform);
    text.innerHTML = riverLabel() + labels();
    routes.innerHTML = renderRoutes();
    const length = camera.scale > 15 ? 2000 : camera.scale > 6 ? 1000 : 500;
    scaleLabel.style.width = `${length/camera.scale}px`;
    scaleLabel.textContent = length>=1000 ? `${number(length/1000)} km` : `${length} m`;
    host.dataset.scale = String(camera.scale);
  }
  function limit(next:Camera) {return {x:clamp(next.x,0,worldWidth),y:clamp(next.y,0,worldHeight),scale:clamp(next.scale,2,43)}}
  function move(next:Camera,animate=false) {
    cancelAnimationFrame(frame);
    next=limit(next);
    if (!animate || reduced) {camera=next; draw(); return;}
    const start={...camera}, began=performance.now();
    const step=(now:number)=>{
      const t=1-(1-Math.min(1,(now-began)/425))**3;
      camera={x:start.x+(next.x-start.x)*t,y:start.y+(next.y-start.y)*t,scale:start.scale+(next.scale-start.scale)*t};
      draw();
      if(t<1) frame=requestAnimationFrame(step);
    };
    frame=requestAnimationFrame(step);
  }
  function zoom(factor:number,x=width/2,y=height/2) {
    const scale=clamp(camera.scale*factor,2,43);
    move({x:camera.x+(x-width/2)*(camera.scale-scale),y:camera.y+(y-height/2)*(camera.scale-scale),scale});
  }
  const resize = new ResizeObserver(()=>{
    const first = width === 1;
    width=svg.clientWidth; height=svg.clientHeight;
    if(first && inOverview) camera=homeFor(width);
    svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
    draw();
  });
  resize.observe(svg);
  ground.innerHTML = baseMarkup;
  function refreshData(refocus:boolean) {
    retry.disabled = true;
    loading ??= loadMap().finally(()=>{loading=undefined;});
    void loading.then(()=>{
      if (destroyed) return;
      ground.innerHTML = baseMarkup;
      notice.hidden = base.complete && routesData.complete;
      const missing = Number(!base.features.length)+Number(!routesData.features.length);
      if (notice.hidden) message.textContent = '';
      else if (missing===2) message.textContent = l('Nie udało się wczytać danych mapy. Lista inwestycji i źródła są dostępne poniżej.','Map data could not load. The project list and sources remain available.');
      else if (missing===1) message.textContent = l('Nie udało się wczytać warstwy mapy. Lista inwestycji i źródła są dostępne poniżej.','A map layer could not load. The project list and sources remain available.');
      else message.textContent = l('Część danych mapy jest niedostępna. Wyświetlamy poprawnie wczytane elementy.','Some map features could not load. The available features are shown.');
      retry.disabled = false;
      draw();
      if (refocus && id) move(fitRoute(id,width,height),true);
    });
  }
  refreshData(focus);

  svg.addEventListener('wheel',event=>{
    if (!event.ctrlKey && document.activeElement!==svg) return;
    event.preventDefault();
    const box=svg.getBoundingClientRect();
    zoom(Math.exp(event.deltaY*.0017),event.clientX-box.left,event.clientY-box.top);
  },{...options,passive:false});

  const pointers = new Map<number,Coord>();
  let dragging = false;
  svg.addEventListener('pointerdown',event=>{
    if (event.button!==0) return;
    if(!pointers.size) dragging=false;
    pointers.set(event.pointerId,[event.clientX,event.clientY]);
  },options);
  svg.addEventListener('pointermove',event=>{
    const old=pointers.get(event.pointerId);
    if (!old) return;
    const next:Coord=[event.clientX,event.clientY];
    const dx=next[0]-old[0],dy=next[1]-old[1];
    if (!dragging && Math.hypot(dx,dy)<4 && pointers.size===1) return;
    if (!svg.hasPointerCapture(event.pointerId)) svg.setPointerCapture(event.pointerId);
    dragging=true;
    const other=[...pointers].find(([key])=>key!==event.pointerId)?.[1];
    if(other) {
      const start=Math.hypot(old[0]-other[0],old[1]-other[1]);
      const end=Math.hypot(next[0]-other[0],next[1]-other[1]);
      const box=svg.getBoundingClientRect();
      if (start>5 && end>5) zoom(start/end,(next[0]+other[0])/2-box.left,(next[1]+other[1])/2-box.top);
    } else move({...camera,x:camera.x-dx*camera.scale,y:camera.y-dy*camera.scale});
    pointers.set(event.pointerId,next);
  },options);
  const release = (event:PointerEvent)=>{pointers.delete(event.pointerId);};
  svg.addEventListener('pointerup',release,options);
  svg.addEventListener('pointercancel',release,options);
  svg.addEventListener('pointerleave',event=>{if(!svg.hasPointerCapture(event.pointerId)) release(event);},options);
  svg.addEventListener('click',event=>{if(dragging){ event.preventDefault(); event.stopPropagation(); dragging=false; }},options);
  svg.addEventListener('keydown',event=>{
    const offsets:Record<string,Coord>={ArrowLeft:[-46,0],ArrowRight:[46,0],ArrowUp:[0,-46],ArrowDown:[0,46]};
    const offset=offsets[event.key];
    if(offset) move({...camera,x:camera.x+offset[0]*camera.scale,y:camera.y+offset[1]*camera.scale});
    else if(event.key==='+' || event.key==='=') zoom(.75);
    else if(event.key==='-') zoom(1.33);
    else return;
    event.preventDefault();
  },options);
  host.addEventListener('click',event=>{
    const command=(event.target as Element).closest<HTMLElement>('[data-map]')?.dataset.map;
    if(command==='in') zoom(.74);
    if(command==='out') zoom(1.35);
    if(command==='reset') move(homeFor(width),true);
    if(command==='retry') refreshData(!routesData.features.some(p=>p.properties.project===id && p.properties.kind!=='alternative'));
  },options);
  return ()=>{destroyed=true;controller.abort();resize.disconnect();cancelAnimationFrame(frame);};
}
