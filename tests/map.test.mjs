import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { after, test } from 'node:test';
import { createServer } from 'vite';

globalThis.location={search:'?lang=en'};
globalThis.document={baseURI:'http://map.test/',documentElement:{}};
globalThis.matchMedia=()=>({matches:true});
globalThis.cancelAnimationFrame=()=>{};
globalThis.ResizeObserver=class {
  constructor(callback){this.callback=callback;}
  observe(){this.callback();}
  disconnect(){}
};
const vite=await createServer({server:{middlewareMode:true,watch:null,ws:false,hmr:false},
  optimizeDeps:{noDiscovery:true,include:[]},appType:'custom'});
after(()=>vite.close());
const {decodeGeoJSON}=await vite.ssrLoadModule('/src/geojson.ts');
const {retainMapData,releaseDigests}=await vite.ssrLoadModule('/src/map-data.ts');
const {age, monumentHeight, commute, projects, sources}=await vite.ssrLoadModule('/src/data.ts');
const datasetBytes={
  basemap:await readFile(new URL('../public/geo/basemap.geojson',import.meta.url)),
  projects:await readFile(new URL('../public/geo/projects.geojson',import.meta.url)),
};
const baseBundle=JSON.parse(datasetBytes.basemap);
const projectBundle=JSON.parse(datasetBytes.projects);

const point=[21.02,52.28],second=[21.04,52.29];
const marker={type:'Feature',properties:{kind:'place',name:'Białołęka'},geometry:{type:'Point',coordinates:point}};
const route={type:'Feature',properties:{kind:'design',project:'m3',source:'m3'},geometry:{type:'LineString',coordinates:[point,second]}};
const collection=(...features)=>({type:'FeatureCollection',features});
const empty={features:[],complete:false};
const flush=()=>new Promise(resolve=>setImmediate(resolve));

test('original project facts, sources, dates and commute calculations remain valid',()=>{
  assert.deepEqual(age('2017-02-26',new Date('2026-12-21Z')),{years:9,months:9,approximate:false});
  assert.equal(monumentHeight('2006',new Date('2026-12-21Z')),20);
  assert.deepEqual(commute(45,35,5,48),[20,80/12,80,10]);
  assert.deepEqual(commute(20,25,5,48),[-10,-40/12,-40,-5]);
  for(const p of projects) {
    for(const fact of [p.route,p.benefit,p.scope,p.status,p.earliest,p.current,p.administrative,...p.milestones,...p.warnings,p.stops,p.cost,p.estimate,p.length].filter(Boolean)){
      assert(fact.text.every(s=>s.length>10));
      assert.match(sources[fact.source].url,/^https:\/\//);
    }
  }
  assert.equal(new Set(projectBundle.features.map(f=>f.properties.project)).size,5);
  for(const f of projectBundle.features) {
    const coords=f.geometry.type==='Point'?[f.geometry.coordinates]:f.geometry.coordinates;
    for(const [x,y] of coords) assert(x>=20.9 && x<=21.148 && y>=52.187 && y<=52.385);
    assert(sources[f.properties.source]);
  }
});

test('both bundled FeatureCollections validate without changing any record or order',()=>{
  for(const [file,bundle,count] of [['basemap',baseBundle,42],['projects',projectBundle,21]]){
    assert.equal(createHash('sha256').update(datasetBytes[file]).digest('hex'),releaseDigests[file]);
    const decoded=decodeGeoJSON(bundle,file);
    assert.equal(decoded.complete,true);
    assert.equal(decoded.features.length,count);
    assert.deepEqual(decoded.features,bundle.features);
    assert.equal(decoded.features[0],bundle.features[0]);
  }
});

test('missing, null, non-array, empty and incorrectly tagged collections are unavailable',()=>{
  for(const value of [null,{},[],{type:'FeatureCollection'},{type:'FeatureCollection',features:null},
    {type:'FeatureCollection',features:{}},collection(),{type:'Feature',features:[marker]}]){
    assert.deepEqual(decodeGeoJSON(value,'basemap'),empty);
  }
});

test('invalid feature properties and tags are skipped, with valid neighbors intact',()=>{
  const rich={...marker,additional:true,properties:{...marker.properties,extra:{visible:true}}};
  const mixed=collection(marker,null,{type:'Feature',geometry:marker.geometry},
    {...marker,properties:null},{...marker,properties:[]},{...marker,type:'Broken'},
    {...marker,properties:{kind:'place'}},{...marker,properties:{kind:'unrecognized',name:'Place'}},rich);
  assert.deepEqual(decodeGeoJSON(mixed,'basemap'),{features:[marker,rich],complete:false});
});

test('coordinates reject unsupported types, bad nesting, non-finite numbers and out-of-range positions',()=>{
  for(const geometry of [
    null,{type:'GeometryCollection',geometries:[]},{type:'Point'},{type:'Point',coordinates:null},
    ...[[point],[],[21],[null,52],['21',52],[NaN,52],[21,Infinity],[181,52],[21,-91],[21,52,Infinity]].map(coordinates=>({type:'Point',coordinates})),
  ]) assert.deepEqual(decodeGeoJSON(collection({...marker,geometry}),'basemap'),empty);
  for(const coordinates of [undefined,point,[point],[[point,second]],[point,null],[point,[21,'52']]])
    assert.deepEqual(decodeGeoJSON(collection({...route,geometry:{type:'LineString',coordinates}}),'projects'),empty);
  const elevated={...marker,geometry:{type:'Point',coordinates:[...point,120]}};
  assert.deepEqual(decodeGeoJSON(collection(elevated),'basemap'),{features:[elevated],complete:true});
});

test('multipart geometries require nonempty parts, and polygon rings must close',()=>{
  const closed=[point,second,[21.03,52.30],point];
  for(const coordinates of [[],[[]],[[...closed.slice(0,-1)]],[[...closed.slice(0,-1),second]],[closed,null]]){
    const bad={type:'Feature',properties:{kind:'water'},geometry:{type:'Polygon',coordinates}};
    assert.deepEqual(decodeGeoJSON(collection(bad),'basemap'),empty);
  }
  const area={type:'Feature',properties:{kind:'green'},geometry:{type:'MultiPolygon',coordinates:[[closed]]}};
  const path={...route,geometry:{type:'MultiLineString',coordinates:[[point,second]]}};
  assert.deepEqual(decodeGeoJSON(collection(area),'basemap'),{features:[area],complete:true});
  assert.deepEqual(decodeGeoJSON(collection(path),'projects'),{features:[path],complete:true});
  assert.deepEqual(decodeGeoJSON(collection({...path,geometry:{type:'MultiLineString',coordinates:[[point],[]]}}),'projects'),empty);
});

test('references, names and the geometry used by each project kind must be usable',()=>{
  for(const properties of [{kind:'design',source:'m3'},{...route.properties,project:'unknown'},
    {...route.properties,source:'toString'},{...route.properties,source:undefined},{...route.properties,kind:'stop'},
    {...route.properties,name:['One language']},{...route.properties,name:['Polski',null]},{...route.properties,name:42}]){
    assert.deepEqual(decodeGeoJSON(collection({...route,properties}),'projects'),empty);
  }
  const translated={...route,properties:{...route.properties,name:['Polski','English']}};
  assert.deepEqual(decodeGeoJSON(collection(translated),'projects'),{features:[translated],complete:true});
});

class Element extends EventTarget {
  children={}; innerHTML=''; textContent=''; hidden=true; disabled=false; dataset={}; style={};
  clientWidth=900; clientHeight=540;
  setAttribute(name,value){this[name]=value;}
  querySelector(selector){return this.children[selector];}
  closest(){return this;}
  click(command){
    this.dataset.map=command;
    this.dispatchEvent(new Event('click'));
  }
}
function host(){
  const el=new Element(), svg=new Element(), notice=new Element();
  for(const selector of ['.positions','.place-labels','.route-features','.ground'])svg.children[selector]=new Element();
  const status=new Element(), retry=new Element();
  notice.children={'[role=status]':status,'[data-map=retry]':retry};
  el.children={svg,'.map-notice':notice,'.map-scale':new Element()};
  return {el,svg,notice,status,retry,ground:svg.children['.ground'],routes:svg.children['.route-features']};
}
let sequence=0;
const fresh=()=>vite.ssrLoadModule('/src/map.ts?scenario='+ ++sequence);
async function settled(map){
  for(let turn=0;map.retry.disabled&&turn<2000;turn++)await flush();
  assert.equal(map.retry.disabled,false,'map data request settled');
}
function fixture(payloads) {
  const calls=[];
  globalThis.fetch=async url=>{
    const key=url.pathname.split('/').at(-1).split('.')[0];
    calls.push(key);
    const payload=await payloads[key];
    if(payload instanceof Error)throw payload;
    const bundled=payload===(key==='basemap'?baseBundle:projectBundle);
    return new Response(bundled?datasetBytes[key]:JSON.stringify(payload));
  };
  return calls;
}

for(const failed of ['basemap','projects']){
  test(`an unavailable ${failed} layer leaves the other layer usable and can retry independently`,async()=>{
    const payloads={basemap:baseBundle,projects:projectBundle};
    payloads[failed]=failed==='basemap'?{}:new Error('Network failed');
    const calls=fixture(payloads);
    const app=await fresh(),map=host();
    const dispose=app.mountMap(map.el,'m3',true);
    try {
      await settled(map);
      assert.equal(map.notice.hidden,false);
      assert.match(map.status.textContent,/project list and sources remain available/);
      assert.equal(map.ground.innerHTML.includes('ground-water'),failed!=='basemap');
      assert.equal(map.routes.innerHTML.includes('#/map/m3'),failed!=='projects');
      assert.ok(Number.isFinite(Number(map.el.dataset.scale)));
      payloads[failed]=failed==='basemap'?baseBundle:projectBundle;
      map.el.click('retry');await settled(map);
      assert.equal(map.notice.hidden,true);
      assert.match(map.ground.innerHTML,/ground-water/);
      assert.match(map.routes.innerHTML,/project-shape design selected/);
      assert.deepEqual(calls,['basemap','projects',failed]);
    }finally{dispose();}
  });
}

test('both layers can fail, retry as mixed data, and retain usable features on subsequent failure',async()=>{
  const payloads={basemap:collection(),projects:collection(null)};
  const calls=fixture(payloads), app=await fresh(),map=host();
  const dispose=app.mountMap(map.el,'',false);
  try{
    await settled(map);
    assert.equal(map.notice.hidden,false);
    assert.match(map.status.textContent,/^Map data could not load/);
    assert.equal(map.ground.innerHTML,'');
    assert.equal(map.routes.innerHTML,'');
    payloads.basemap=collection({...marker,properties:{kind:'place',name:'constructor'}},null);
    payloads.projects=collection(route,null);
    map.el.click('retry');await settled(map);
    assert.match(map.status.textContent,/Some map features could not load/);
    map.el.click('in');map.el.click('in');map.el.click('in');
    assert.match(map.svg.children['.place-labels'].innerHTML,/>constructor<\/text>/);
    assert.match(map.routes.innerHTML,/#\/map\/m3/);
    const markup=map.routes.innerHTML;
    payloads.projects={};
    map.el.click('retry');await settled(map);
    assert.equal(map.routes.innerHTML,markup);
    assert.deepEqual(calls,['basemap','projects','basemap','projects','basemap','projects']);
  }finally{dispose();}
});

test('concurrent mounts share the load and disposed views cannot draw or keep listeners',async()=>{
  let sendRoutes;
  const calls=fixture({basemap:baseBundle,projects:new Promise(resolve=>{sendRoutes=resolve;})});
  const app=await fresh(),old=host(),current=host();
  const disposeOld=app.mountMap(old.el,'',false);
  app.setMapFilter('project','m3');
  const disposeCurrent=app.mountMap(current.el,'m3',true);
  disposeOld();
  try{
    assert.deepEqual(calls,['basemap','projects']);
    sendRoutes(projectBundle);
    await settled(current);
    assert.equal(old.ground.innerHTML,'');assert.equal(old.routes.innerHTML,'');
    assert.match(current.routes.innerHTML,/#\/map\/m3/);
    assert.doesNotMatch(current.routes.innerHTML,/#\/map\/winnica|NaN|Infinity/);
    const before=current.el.dataset.scale;
    disposeCurrent();
    current.el.click('in');
    assert.equal(current.el.dataset.scale,before);
    const disposeRemount=app.mountMap(current.el,'',false);
    try{
      await settled(current);current.el.click('in');
      assert.equal(Number(current.el.dataset.scale),Math.max(2,Number(before)*.74));
      assert.equal(calls.length,2);
    }finally{disposeRemount();}
  }finally{disposeCurrent();}
});

test('first usable partial keeps feature order and isolates exact rendering duplicates',()=>{
  const rich={...route,metadata:'ignored by the map'};
  const otherSource={...route,properties:{...route.properties,source:'m3History'}};
  const partial=decodeGeoJSON(collection(route,rich,otherSource,null),'projects');
  assert.deepEqual(retainMapData(empty,partial,false),{features:[route,otherSource],complete:false});
});

test('smaller, larger and clean-looking unverified retries cannot replace the last usable layer',()=>{
  const next={...route,properties:{...route.properties,name:'Next'}};
  const extra={...route,properties:{...route.properties,name:'Extra'}};
  const initial=retainMapData(empty,decodeGeoJSON(collection(next,route,null),'projects'),false);
  for(const payload of [collection(route,null),collection(route,extra,next,null),collection(extra),null,collection()]){
    const decoded=decodeGeoJSON(payload,'projects');
    assert.equal(retainMapData(initial,decoded,false),initial);
    assert.deepEqual(initial.features,[next,route]);
  }
});

test('the byte-verified snapshot replaces a larger partial with intentional removals',async()=>{
  const extras=Array.from({length:3},(_,i)=>({...route,properties:{...route.properties,name:'Extra '+i}}));
  const payloads={basemap:baseBundle,projects:collection(...projectBundle.features,...extras,null)};
  const calls=fixture(payloads), app=await fresh(),map=host();
  const dispose=app.mountMap(map.el,'',false);
  try{
    await settled(map);
    assert.match(map.routes.innerHTML,/Extra 2/);
    const saved=map.routes.innerHTML;
    const ground=map.ground.innerHTML;
    payloads.projects=new Error('Disconnected');
    map.el.click('retry');await settled(map);
    assert.equal(map.routes.innerHTML,saved);
    payloads.projects=collection(...projectBundle.features);
    map.el.click('retry');await settled(map);
    assert.equal(map.routes.innerHTML,saved,'same features encoded differently are not the release bytes');
    assert.equal(map.notice.hidden,false);
    payloads.projects=projectBundle;
    map.el.click('retry');await settled(map);
    assert.equal(map.notice.hidden,true);
    assert.doesNotMatch(map.routes.innerHTML,/Extra [0-2]/);
    assert.equal(map.ground.innerHTML,ground);
    assert.deepEqual(calls,['basemap','projects','projects','projects','projects']);
  }finally{dispose();}
});
