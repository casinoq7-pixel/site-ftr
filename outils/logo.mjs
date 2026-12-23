/* Vectorise le logo d'origine (sources/logo.jpg) en tracés SVG */
import sharp from 'sharp'; import fs from 'node:fs';
const K=6, box={left:300,top:366,width:730,height:306};
const {data,info}=await sharp('sources/logo.jpg').extract(box).greyscale().blur(.8).resize(box.width*K,box.height*K,{kernel:'cubic'}).raw().toBuffer({resolveWithObject:true});
const W=info.width,H=info.height,on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&data[(y*W+x)*info.channels]>120;
const seen=new Set(), paths=[];
for(let y=0;y<H;y++)for(let x=0;x<W;x++) if(on(x,y)&&!on(x,y-1)&&!seen.has(x+','+y)){ // bord haut non visité : on suit le contour
  let px=x,py=y,d=0;const p=[];const D=[[1,0],[0,1],[-1,0],[0,-1]];
  do{ if(d===0)seen.add(px+','+py); p.push([px,py]); px+=D[d][0];py+=D[d][1];
    const L=[[0,-1],[0,0],[-1,0],[-1,-1]][d], R=[[0,0],[-1,0],[-1,-1],[0,-1]][d];
    if(on(px+L[0],py+L[1])) d=(d+3)%4; else if(!on(px+R[0],py+R[1])) d=(d+1)%4;
  }while(!(px===x&&py===y&&d===0)&&p.length<200000);
  if(p.length>60*K/3)paths.push(p);}
const rdp=(p,e)=>{const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;const st=[[0,p.length-1]];while(st.length){const[a,b]=st.pop();let m=0,k=-1;const[ax,ay]=p[a],[bx,by]=p[b],l=Math.hypot(bx-ax,by-ay)||1;for(let i=a+1;i<b;i++){const q=l<2?Math.hypot(p[i][0]-ax,p[i][1]-ay):Math.abs((by-ay)*p[i][0]-(bx-ax)*p[i][1]+bx*ay-by*ax)/l;if(q>m){m=q;k=i}}if(m>e){keep[k]=1;st.push([a,k],[k,b])}}return p.filter((_,i)=>keep[i])};
const o=paths.map(p=>{const half=p.length>>1;const q=[...rdp(p.slice(0,half+1),2.2),...rdp(p.slice(half),2.2).slice(1)];const xs=p.map(v=>v[0]/K+box.left),ys=p.map(v=>v[1]/K+box.top);
  return {x:[Math.min(...xs.slice(0,1e5)),Math.max(...xs.slice(0,1e5))].map(v=>+v.toFixed(1)),y:[Math.min(...ys.slice(0,1e5)),Math.max(...ys.slice(0,1e5))].map(v=>+v.toFixed(1)),n:q.length,d:'M'+q.map(v=>(v[0]/K+box.left).toFixed(1)+' '+(v[1]/K+box.top).toFixed(1)).join('L')+'Z'}});
fs.writeFileSync('outils/logo-traces.json',JSON.stringify(o));
o.forEach((p,i)=>console.log(i,p.x,p.y,p.n));
