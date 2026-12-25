// Serves public/ at http://localhost:3000
import {createServer} from 'node:http';import {readFileSync} from 'node:fs';import {normalize} from 'node:path';
const T={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp',mp4:'video/mp4'},port=process.env.PORT||3000;
createServer((q,r)=>{const f=normalize('/'+(decodeURIComponent(q.url.split('?')[0]).slice(1)||'index.html'));try{const b=readFileSync('public'+f);r.setHeader('content-type',T[f.split('.').pop()]||'application/octet-stream');r.end(b)}catch{r.statusCode=404;r.end('Not found')}}).listen(port,()=>console.log('http://localhost:'+port));
