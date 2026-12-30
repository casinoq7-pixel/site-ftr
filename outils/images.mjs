/* Prépare les images : sources/*.jpg -> src/img/NOM-LARGEUR.webp + src/images.json. 
   sources/grand/NOM.jpg : la même image en deux ou quatre fois plus grand, faite sur le Mac par outils/agrandir.swift ; elle passe devant quand elle existe. */
import sharp from 'sharp'; import fs from 'node:fs';
const out='src/img', index={};
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
await Promise.all(fs.readdirSync('sources').filter(f=>f.endsWith('.jpg')&&f!=='logo.jpg').map(async f=>{
  const nom=f.slice(0,-4), gr='sources/grand/'+f, g=fs.existsSync(gr)?Math.round((await sharp(gr).metadata()).width/(await sharp('sources/'+f).metadata()).width):1; let im=sharp((g>1?'sources/grand/':'sources/')+f); const coupe=(left,top,width,height)=>im.extract({left:left*g,top:top*g,width:width*g,height:height*g}).toBuffer();
  if(/^mariage-\d/.test(nom)){ // film 16:9 dans un cadre vertical : on garde l'image, sans le sous-titre incrusté
    im=sharp(await coupe(0,657,1080,549)); }
  if(nom==='mariage-parvis'){ // sans le titre du bas ; le petit logo de l'arche passe dans l'ombre
    const o=Buffer.from(`<svg width="${1080*g}" height="${1650*g}" viewBox="0 0 1080 1650"><defs><filter id="b"><feGaussianBlur stdDeviation="16"/></filter></defs><path d="M405 912V790Q420 735 560 735Q700 735 716 790V912Z" fill="#161616" filter="url(#b)"/><path d="M425 890V790H698V890Z" fill="#161616"/></svg>`);
    im=sharp(await sharp(await coupe(0,0,1080,1650)).composite([{input:o}]).toBuffer()); }
  if(/^tek7-/.test(nom)) im=sharp(await coupe(0,100,1276,520)); // sans les bandes noires
  if(nom==='mwc-affiche') im=sharp(await coupe(0,0,1080,1700));
  const moi=/^moi-/.test(nom); if(moi) im=im.keepIccProfile(); // portraits : couleurs d'origine, profil compris
  const b=await im.toBuffer(), {width:w,height:h}=await sharp(b).metadata();
  const max=Math.min(w,h>w?2200:3200), ls=[480,900,1440,2160].filter(x=>x<max*.9); ls.push(max);
  await Promise.all(ls.map(l=>(moi?sharp(b).keepIccProfile():sharp(b)).resize(l).webp({quality:l>2000?74:84,smartSubsample:true}).toFile(`${out}/${nom}-${l}.webp`)));
  index[nom]={w:max,h:Math.round(h*max/w),l:ls};
}));
fs.writeFileSync('src/images.json',JSON.stringify(Object.fromEntries(Object.entries(index).sort()),null,0));
const og=await sharp('sources/grand/ifma-louvre.jpg').resize(1200,630,{position:'attention'}).jpeg({quality:82}).toFile('src/og.jpg');
