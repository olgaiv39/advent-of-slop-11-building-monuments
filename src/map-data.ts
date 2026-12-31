import { decodeGeoJSON, type MapData, type MapFile } from './geojson';

// These are the authored, unversioned static snapshots shipped with this build.
// The tests verify each fingerprint against the corresponding public file.
export const releaseDigests:Record<MapFile,string> = {
  basemap:'3b1f8be3276b30fd96f1503ac9a7cd436c2a8977c0925515b0ad518b36254df9',
  projects:'24dadba68e440606381191b266ce416335d724e7617ad4b033f38e2a80984da8',
};

export function retainMapData(previous:MapData,next:MapData,authoritative:boolean):MapData {
  if(authoritative&&next.complete)return next;
  if(previous.features.length||!next.features.length)return previous;

  // Without stable feature IDs only exact rendering/provenance duplicates
  // can be identified. Keep their first occurrence in the response order.
  const seen=new Set<string>();
  const features=next.features.filter(({geometry:{type,coordinates},properties:{kind,project,source,name}})=>{
    const identity=JSON.stringify([type,coordinates,kind,project,source,name]);
    if(seen.has(identity))return false;
    seen.add(identity);
    return true;
  });
  return {features,complete:false};
}

export async function fetchGeo(file:MapFile,previous:MapData):Promise<MapData> {
  if(previous.complete)return previous;
  try {
    const response=await fetch(new URL(`./geo/${file}.geojson`,document.baseURI));
    if(!response.ok)return previous;
    const bytes=await response.arrayBuffer();
    const next=decodeGeoJSON(JSON.parse(new TextDecoder().decode(bytes)),file);
    let authoritative=false;
    if(next.complete&&globalThis.crypto?.subtle){
      const hash=await crypto.subtle.digest('SHA-256',bytes);
      authoritative=Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join('')===releaseDigests[file];
    }
    return retainMapData(previous,next,authoritative);
  } catch {
    return previous;
  }
}
