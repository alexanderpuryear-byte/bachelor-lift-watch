# Reads the OpenStreetMap XML for the Mt. Bachelor box and writes the features the picture needs.
import json, sys
import xml.etree.ElementTree as ET
from collections import Counter
root = ET.parse(sys.argv[1]).getroot()
nodes = {}
node_tags = []
for n in root.iter('node'):
    nodes[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
    tags = {t.get('k'): t.get('v') for t in n.findall('tag')}
    if tags:
        node_tags.append({'id': n.get('id'), 'lat': float(n.get('lat')), 'lon': float(n.get('lon')), 'tags': tags})
ways = {}
for w in root.iter('way'):
    tags = {t.get('k'): t.get('v') for t in w.findall('tag')}
    refs = [nd.get('ref') for nd in w.findall('nd')]
    ways[w.get('id')] = {'tags': tags, 'pts': [nodes[r] for r in refs if r in nodes], 'closed': len(refs) > 2 and refs[0] == refs[-1]}
rels = []
for r in root.iter('relation'):
    tags = {t.get('k'): t.get('v') for t in r.findall('tag')}
    members = [(m.get('type'), m.get('ref'), m.get('role')) for m in r.findall('member')]
    rels.append({'tags': tags, 'members': members})
c = Counter()
for w in ways.values():
    for k in ['aerialway', 'piste:type', 'building', 'highway', 'natural', 'landuse', 'amenity', 'leisure']:
        if k in w['tags']:
            c[k + '=' + w['tags'][k]] += 1
print('ways', len(ways), 'nodes', len(nodes), 'relations', len(rels))
print(c.most_common(45))
print('relation tags', Counter(r['tags'].get('piste:type', r['tags'].get('type', '?')) for r in rels).most_common(10))
lifts = [dict(name=w['tags'].get('name'), kind=w['tags'].get('aerialway'), pts=w['pts']) for w in ways.values() if 'aerialway' in w['tags']]
for l in lifts:
    print('LIFT', l['name'], l['kind'], len(l['pts']), l['pts'][0], l['pts'][-1])
peaks = [n for n in node_tags if n['tags'].get('natural') in ('peak', 'volcano')]
print('PEAKS', [(p['tags'].get('name'), p['lat'], p['lon'], p['tags'].get('ele')) for p in peaks])
out = {
    'lifts': lifts,
    'pistes': [dict(name=w['tags'].get('name'), diff=w['tags'].get('piste:difficulty'), kind=w['tags'].get('piste:type'), area=w['closed'] and w['tags'].get('area') == 'yes', closed=w['closed'], pts=w['pts']) for w in ways.values() if 'piste:type' in w['tags']],
    'wood': [w['pts'] for w in ways.values() if w['closed'] and (w['tags'].get('natural') == 'wood' or w['tags'].get('landuse') == 'forest')],
    'buildings': [dict(name=w['tags'].get('name'), pts=w['pts']) for w in ways.values() if 'building' in w['tags'] and w['closed']],
    'parking': [w['pts'] for w in ways.values() if w['tags'].get('amenity') == 'parking' and w['closed']],
    'roads': [dict(kind=w['tags']['highway'], pts=w['pts']) for w in ways.values() if 'highway' in w['tags']],
    'water': [w['pts'] for w in ways.values() if w['tags'].get('natural') == 'water' and w['closed']],
    'peaks': peaks,
    'named_nodes': [n for n in node_tags if 'name' in n['tags']],
}
# Multipolygon woods from relations, outer rings only.
for r in rels:
    if r['tags'].get('natural') == 'wood' or r['tags'].get('landuse') == 'forest':
        for t, ref, role in r['members']:
            if t == 'way' and role == 'outer' and ref in ways:
                out['wood'].append(ways[ref]['pts'])
    if 'piste:type' in r['tags']:
        for t, ref, role in r['members']:
            if t == 'way' and ref in ways:
                w = ways[ref]
                out['pistes'].append(dict(name=r['tags'].get('name'), diff=r['tags'].get('piste:difficulty'), kind=r['tags'].get('piste:type'), area=False, closed=w['closed'], pts=w['pts']))
json.dump(out, open('osm_features.json', 'w'))
print('pistes', len(out['pistes']), 'wood', len(out['wood']), 'buildings', len(out['buildings']), 'parking', len(out['parking']), 'roads', len(out['roads']))
