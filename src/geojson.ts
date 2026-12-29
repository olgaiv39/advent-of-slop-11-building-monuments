import { getProject, sources, type SourceId, type Text } from './data';

export type Coord = [number,number,...number[]];
type Geometry =
  | {type:'Point'; coordinates:Coord}
  | {type:'LineString'; coordinates:Coord[]}
  | {type:'MultiLineString'|'Polygon'; coordinates:Coord[][]}
  | {type:'MultiPolygon'; coordinates:Coord[][][]};
export type Feature = {type:'Feature'; properties:{kind:string; project?:string; name?:string|Text; source?:SourceId}; geometry:Geometry};
export type MapFile = 'basemap'|'projects';
export type MapData = {features:Feature[]; complete:boolean};

const baseAreas = new Set(['green','water']);
export const groundKinds = ['green','water','street','artery','rail','tram','subway'];
const baseLines = new Set(groundKinds.filter(kind=>!baseAreas.has(kind)));
const baseLabels = new Set(['place','station','metro']);
const projectLines = new Set(['design','preliminary','alternative','construction','context']);
const projectMarkers = new Set(['stop','environment','context']);
const object = (value:unknown):value is Record<string,unknown> => !!value && typeof value==='object' && !Array.isArray(value);
const finite = (value:unknown):value is number => typeof value==='number' && Number.isFinite(value);
function arrayOf<T>(value:unknown, item:(entry:unknown)=>entry is T, minimum=1):value is T[] {
  if (!Array.isArray(value) || value.length<minimum) return false;
  for (const entry of value) if (!item(entry)) return false;
  return true;
}
function position(value:unknown):value is Coord {
  if (!arrayOf(value,finite,2)) return false;
  const [lon,lat]=value;
  return lon!==undefined && lat!==undefined && Math.abs(lon)<=180 && Math.abs(lat)<=90;
}
const line = (value:unknown):value is Coord[] => arrayOf(value,position,2);
function ring(value:unknown):value is Coord[] {
  if (!arrayOf(value,position,4)) return false;
  const first=value[0]!, last=value.at(-1)!;
  return first.length===last.length && first.every((ordinate,index)=>ordinate===last[index]);
}
const polygon = (value:unknown):value is Coord[][] => arrayOf(value,ring);
function geometry(value:unknown):value is Geometry {
  if (!object(value)) return false;
  switch (value.type) {
    case 'Point': return position(value.coordinates);
    case 'LineString': return line(value.coordinates);
    case 'MultiLineString': return arrayOf(value.coordinates,line);
    case 'Polygon': return polygon(value.coordinates);
    case 'MultiPolygon': return arrayOf(value.coordinates,polygon);
    default: return false;
  }
}
const nonempty = (value:unknown):value is string => typeof value==='string' && value.trim().length>0;
const name = (value:unknown) => nonempty(value) || (arrayOf(value,nonempty,2) && value.length===2);
function feature(value:unknown, file:MapFile):value is Feature {
  if (!object(value) || value.type!=='Feature' || !object(value.properties) || !geometry(value.geometry)) return false;
  const {kind,project,source,name:label}=value.properties;
  if (typeof kind!=='string') return false;
  const type=value.geometry.type;
  const linear=type==='LineString'||type==='MultiLineString';
  if (file==='basemap') {
    if (type==='Point') return baseLabels.has(kind) && name(label);
    return linear ? baseLines.has(kind) : baseAreas.has(kind);
  }
  if (typeof project!=='string' || !getProject(project) || typeof source!=='string' || !Object.hasOwn(sources,source)) return false;
  if (label!==undefined && !name(label)) return false;
  return type==='Point' ? projectMarkers.has(kind) : linear && projectLines.has(kind);
}

export function decodeGeoJSON(value:unknown, file:MapFile):MapData {
  if (!object(value) || value.type!=='FeatureCollection' || !Array.isArray(value.features)) return {features:[],complete:false};
  const features=value.features.filter((item:unknown):item is Feature=>feature(item,file));
  return {features,complete:features.length>0 && features.length===value.features.length};
}
