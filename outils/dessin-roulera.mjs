/* Affiche du clip « Roulera » : dessin maison, aucune image du clip. node outils/dessin-roulera.mjs -> sources/roulera-dessin.jpg, puis node outils/images.mjs */
import sharp from 'sharp';
let g=71;const h=()=>(g=g*16807%2147483647)/2147483647,D=[],L=[];
const add=(p,t,a)=>p.push(`<${t} ${Object.entries(a).map(([k,v])=>`${k}="${v}"`).join(' ')}/>`);
const lisse=p=>p.reduce((s,[x,y],i)=>{if(!i)return`M${x} ${y}`;const a=p[i-2]||p[i-1],b=p[i-1],c=[x,y],d=p[i+1]||c;return s+`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(d[0]-b[0])/6} ${c[1]-(d[1]-b[1])/6} ${x} ${y}`},'');
const main=(pts,c='#fff',w=11,n=2,z=11)=>{for(let i=0;i<n;i++)add(D,'path',{d:lisse(pts.map(([x,y])=>[x+(h()-.5)*z,y+(h()-.5)*z])),stroke:c,'stroke-width':i?w*.42:w,opacity:i?.85:1})};
const rond=(x,y,r,a=0,b=6.6,n=20)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[x+Math.cos(t)*r,y+Math.sin(t)*r]});
/* lasers */
[-60,190,420,640,860,1080,1310,1560,1830,2060].forEach((x,i)=>{const c=i%3?'#8f6bff':'#4fd6ff',d=`M${960+(x-960)*.16} -20L${x} 905`;add(L,'path',{d,stroke:c,'stroke-width':16,opacity:.55,filter:'url(#f)'});add(L,'path',{d,stroke:'#efeaff','stroke-width':3.2});add(L,'ellipse',{cx:x,cy:908,rx:46,ry:8,fill:c,opacity:.8,filter:'url(#f)'})});
/* sol */
main([[40,908],[500,900],[1000,910],[1500,902],[1890,907]],'#e5341d',8);
/* phare */
add(D,'path',{d:'M372 655L-40 560V900L372 690Z',fill:'url(#p)',opacity:.85});
/* carrosserie pleine, pour que les lasers passent derrière */
const corps=[[338,800],[322,720],[372,626],[520,588],[690,562],[768,540],[925,424],[1045,402],[1200,436],[1380,524],[1505,592],[1580,650],[1598,730],[1580,805]];
add(D,'path',{d:lisse(corps)+'L1580 830L338 830Z',fill:'#0b0910'});
[[590,790],[1340,790]].forEach(([x,y])=>add(D,'circle',{cx:x,cy:y,r:150,fill:'#e5341d',opacity:.55,filter:'url(#g)'}));
main(corps,'#fff',14,3);
main([[338,800],[400,818],[455,812]]);main([[455,812],[470,700],[590,646],[712,700],[726,815]]);main([[726,818],[960,826],[1200,820]]);main([[1200,820],[1215,700],[1340,644],[1465,700],[1480,815]]);main([[1480,815],[1530,820],[1580,805]]);
main([[812,548],[935,452],[1045,430],[1160,454],[1262,528],[1240,550],[1020,552],[812,548]],'#fff',8);main([[1078,434],[1090,552]],'#fff',8);
main([[770,556],[765,690],[790,800]],'#fff',6,1);main([[1092,556],[1112,690],[1100,806]],'#fff',6,1);main([[1030,612],[1075,610]],'#fff',9,1);
main([[330,745],[420,740],[466,742]],'#fff',6,1);main([[1482,742],[1540,738],[1594,736]],'#fff',6,1);main([[1420,556],[1480,556],[1560,600]],'#fff',7,1);
main(rond(392,672,34),'#FBE563',12,2,4);main([[1566,662],[1598,672],[1596,700]],'#e5341d',16);
[[590,790],[1340,790]].forEach(([x,y])=>{add(D,'circle',{cx:x,cy:y,r:112,fill:'#08060a'});main(rond(x,y,112),'#fff',14,3);main(rond(x,y,74),'#ff4a2e',10,2,5);for(let i=0;i<5;i++){const a=i*1.2566-.3;main([[x+Math.cos(a)*16,y+Math.sin(a)*16],[x+Math.cos(a+.12)*44,y+Math.sin(a+.12)*44],[x+Math.cos(a)*72,y+Math.sin(a)*72]],'#ff4a2e',11)}main(rond(x,y,13),'#ff4a2e',8,1,2)});
/* vitesse */
main([[1660,560],[1760,556],[1870,562]],'#fff',9);main([[1690,640],[1800,636],[1880,642]],'#FBE563',9);main([[1650,730],[1740,726],[1800,731]],'#fff',9);

await sharp(Buffer.from(`<svg viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" width="2880" height="1620"><defs>
<radialGradient id="r" cx=".62" cy=".9" r=".6"><stop offset="0" stop-color="#e5341d" stop-opacity=".62"/><stop offset="1" stop-color="#e5341d" stop-opacity="0"/></radialGradient>
<radialGradient id="v" cx=".5" cy="-.05" r=".8"><stop offset="0" stop-color="#6a30b8" stop-opacity=".75"/><stop offset="1" stop-color="#6a30b8" stop-opacity="0"/></radialGradient>
<linearGradient id="p" x1="1" x2="0"><stop offset="0" stop-color="#FBE563" stop-opacity=".9"/><stop offset="1" stop-color="#FBE563" stop-opacity="0"/></linearGradient>
<filter id="f"><feGaussianBlur stdDeviation="9"/></filter><filter id="g" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 -.18"/></filter></defs><rect width="1920" height="1080" fill="#060509"/><rect width="1920" height="1080" fill="url(#v)"/><rect width="1920" height="1080" fill="url(#r)"/><g id="lasers">${L.join('')}</g><g id="d" fill="none" stroke-linecap="round" stroke-linejoin="round">${D.join('')}</g><rect width="1920" height="1080" filter="url(#grain)" opacity=".16"/></svg>`)).jpeg({quality:93}).toFile('sources/roulera-dessin.jpg');
