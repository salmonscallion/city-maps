import json,urllib.parse,subprocess,time,sys
box=sys.argv[1]  # W,N,E,S
for q in sys.argv[2:]:
    u='https://nominatim.openstreetmap.org/search?'+urllib.parse.urlencode({'q':q,'format':'jsonv2','limit':4,'viewbox':box,'bounded':1,'addressdetails':0})
    r=json.loads(subprocess.check_output(['curl','-s','-A','city-map-builder/1.0',u]) or b'[]')
    print('##',q)
    for x in r: print('  ',x['lat'],x['lon'],x['osm_type']+'/'+str(x['osm_id']),x['type'],x['display_name'][:110])
    time.sleep(1.2)
