// Serves the page fonts from node_modules, so the checks look the same without a connection to Google Fonts.
const fs=require('fs'),path=require('path');
const css=[['Barlow','barlow',[400,500,600,700]],['Barlow Condensed','barlow-condensed',[500,600,700]]].map(([n,p,w])=>w.map(k=>`@font-face{font-family:"${n}";font-weight:${k};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname,'../node_modules/@fontsource',p,'files',`${p}-latin-${k}-normal.woff2`)).toString('base64')})}`).join('')).join('');
module.exports=c=>c.route(/fonts\.googleapis\.com/,r=>r.fulfill({contentType:'text/css',headers:{'access-control-allow-origin':'*'},body:css}));
