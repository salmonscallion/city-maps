import {layers, namedFlavor} from '@protomaps/basemaps';
import fs from 'fs';
const ls = layers('protomaps', namedFlavor('light'), {lang:'en'})
  .filter(l => !/pois|shield|oneway|address/.test(l.id));
for (const l of ls) if (l.layout) delete l.layout['icon-image'];
fs.writeFileSync(new URL('../vendor/basemap-layers.json', import.meta.url), JSON.stringify(ls));
console.log(ls.length, [...new Set(JSON.stringify(ls).match(/Noto Sans[^"\]]*/g))]);
