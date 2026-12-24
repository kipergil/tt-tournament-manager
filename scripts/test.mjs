// Runs every check in tests/. Needs "npm run build" and "npm run offline" first, and Playwright's browser: npx playwright install chromium
import {spawnSync} from 'node:child_process';
let bad=0;for(const t of['logic','menu','message','export-print']){const r=spawnSync('node',[`tests/${t}.js`],{encoding:'utf8'});const o=r.stdout+r.stderr,f=r.status!==0||/^FAIL/m.test(o);console.log((f?'FAIL ':'ok   ')+t);if(f){bad++;console.log(o.slice(-1500))}}
process.exit(bad?1:0);
