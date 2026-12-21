"""Extract a small offline Warsaw map from an OSM PBF."""
import json
import sys
import osmium
from shapely import wkb
from shapely.geometry import box, mapping

bounds = box(20.900, 52.187, 21.148, 52.385)
geom = osmium.geom.WKBFactory()
layers = {}
labels = []
districts = {"Białołęka","Targówek","Praga-Północ","Praga-Południe","Bielany","Żoliborz","Śródmieście","Wawer","Wesoła","Mokotów","Rembertów","Żerań","Gocław","Saska Kępa","Bródno","Tarchomin","Nowodwory","Praga","Winnica","Żoliborz","Choszczówka","Marymont","Grochów","Siekierki","Zacisze","Derby"}
stations = {"Młociny","Kondratowicza","Bródno","Dworzec Wileński","Stadion Narodowy","Warszawa Stadion","Warszawa Wschodnia","Warszawa Żerań","Warszawa Płudy","Warszawa Toruńska","Warszawa Gdańska","Warszawa Praga","Warszawa Olszynka Grochowska","Winnica","Żerań FSO","Rondo Wiatraczna"}
refs = {}
road_names = {"Modlińska","Myśliborska","Światowida","Aleja Ryszarda Kuklińskiego","Familijna","Jagiellońska","Matki Teresy z Kalkuty","Rembielińska","Świętego Wincentego","Głębocka","Zaułek","Geodezyjna","Berensona","Aleja Jerzego Waszyngtona","Aleja Stanów Zjednoczonych","Generała Tadeusza Bora-Komorowskiego","Afrykańska","Międzynarodowa","Egipska","Kijowska","Podskarbińska","Grochowska","Ostrobramska","Jana Nowaka-Jeziorańskiego","Generała Augusta Emila Fieldorfa","Kondratowicza"}

def add(shape, name, kind, simplify):
    if shape.is_empty or not shape.intersects(bounds):
        return
    shape = shape.intersection(bounds).simplify(simplify)
    for part in shape.geoms if hasattr(shape, 'geoms') else [shape]:
        if part.geom_type in ('Polygon','LineString') and not part.is_empty:
            layers.setdefault(kind, []).append(part)

class Map(osmium.SimpleHandler):
    def node(self, node):
        t = node.tags
        name = t.get('name')
        coord = [node.location.lon, node.location.lat]
        if not (20.9 <= coord[0] <= 21.148 and 52.187 <= coord[1] <= 52.385): return
        if name in districts and t.get('place'):
            labels.append((name, 'place', coord))
        if name in stations and (t.get('railway') in ('station','halt','tram_stop') or t.get('station') == 'subway'):
            kind = 'metro' if t.get('station') == 'subway' else 'station'
            if not any(n == name and k == kind for n,k,_ in labels): labels.append((name,kind,coord))
    def way(self, way):
        t = way.tags
        name = t.get('name')
        road = t.get('highway', '')
        rail = t.get('railway', '')
        kind = 'artery' if road.split('_')[0] in ('motorway','trunk','primary','secondary') else 'street' if road == 'tertiary' else rail if rail in ('rail','tram','subway') and not t.get('service') else ''
        if not kind and name not in road_names: return
        if not any(n.location.valid() and 20.89 < n.lon < 21.16 and 52.18 < n.lat < 52.39 for n in way.nodes): return
        try: shape = wkb.loads(geom.create_linestring(way), hex=True)
        except (RuntimeError, ValueError): return
        if kind: add(shape,name,kind,.000045)
        if name in road_names: refs.setdefault(name,[]).append(list(shape.coords))
    def area(self, area):
        t = area.tags
        if t.get('natural') == 'water' or t.get('waterway') == 'riverbank': kind = 'water'
        elif t.get('landuse') == 'forest' or t.get('natural') == 'wood' or t.get('leisure') == 'park': kind = 'green'
        else: return
        if not any(n.location.valid() and 20.88 < n.lon < 21.17 and 52.17 < n.lat < 52.40 for ring in area.outer_rings() for n in ring): return
        try: shape = wkb.loads(geom.create_multipolygon(area),hex=True)
        except (RuntimeError, ValueError): return
        if not shape.is_valid: shape = shape.buffer(0)
        if shape.area > .000012: add(shape,t.get('name'),kind,.000065)

Map().apply_file(sys.argv[1],locations=True)
def rounded(value):
    if isinstance(value, (tuple,list)): return [rounded(child) for child in value]
    return round(value,5) if isinstance(value,float) else value
features = []
for kind, parts in layers.items():
    geom_type = 'Polygon' if kind in ('water','green') else 'LineString'
    coords = [rounded(mapping(part)['coordinates']) for part in parts if part.geom_type == geom_type]
    features.append({'type':'Feature','properties':{'kind':kind},'geometry':{'type':'Multi'+geom_type,'coordinates':coords}})
for name,kind,coord in sorted(labels):
    features.append({'type':'Feature','properties':{'kind':kind,'name':name},'geometry':{'type':'Point','coordinates':rounded(coord)}})
assert len(layers.get('water', [])) > 2 and len(layers.get('tram',[])) > 20
with open('public/geo/basemap.geojson','w') as f: json.dump({'type':'FeatureCollection','features':features},f,ensure_ascii=False,separators=(',',':'))
with open('geo-references.json','w') as f: json.dump(rounded(refs)|{'labels':rounded(labels)},f,ensure_ascii=False,separators=(',',':'))
print({k:len(v) for k,v in layers.items()})

