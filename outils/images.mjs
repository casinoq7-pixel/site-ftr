/* Prépare les images : sources/*.jpg -> src/img/NOM-LARGEUR.webp + src/images.json. Jamais agrandies. */
import sharp from 'sharp'; import fs from 'node:fs';
const out='src/img', index={};
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
await Promise.all(fs.readdirSync('sources').filter(f=>f.endsWith('.jpg')&&f!=='logo.jpg').map(async f=>{
  const nom=f.slice(0,-4); let im=sharp('sources/'+f);
  if(/^mariage-\d/.test(nom)){ // film 16:9 dans un cadre vertical : on garde l'image, sans le sous-titre incrusté
    im=sharp(await im.extract({left:0,top:657,width:1080,height:549}).toBuffer()); }
  if(nom==='mariage-parvis'){ // sans le titre du bas ; le petit logo de l'arche passe dans l'ombre
    const o=Buffer.from('<svg width="1080" height="1650"><defs><filter id="b"><feGaussianBlur stdDeviation="16"/></filter></defs><path d="M405 912V790Q420 735 560 735Q700 735 716 790V912Z" fill="#161616" filter="url(#b)"/><path d="M425 890V790H698V890Z" fill="#161616"/></svg>');
    im=sharp(await sharp(await im.extract({left:0,top:0,width:1080,height:1650}).toBuffer()).composite([{input:o}]).toBuffer()); }
  if(/^tek7-/.test(nom)) im=sharp(await im.extract({left:0,top:100,width:1276,height:520}).toBuffer()); // sans les bandes noires
  if(nom==='mwc-affiche') im=sharp(await im.extract({left:0,top:0,width:1080,height:1700}).toBuffer());
  const b=await im.toBuffer(), {width:w,height:h}=await sharp(b).metadata();
  const ls=[480,900,1440].filter(x=>x<w); ls.push(w);
  await Promise.all(ls.map(l=>sharp(b).resize(l).webp({quality:86,smartSubsample:true}).toFile(`${out}/${nom}-${l}.webp`)));
  index[nom]={w,h,l:ls};
}));
fs.writeFileSync('src/images.json',JSON.stringify(Object.fromEntries(Object.entries(index).sort()),null,0));
const og=await sharp('sources/ifma-louvre.jpg').resize(1200,630,{position:'attention'}).jpeg({quality:82}).toFile('src/og.jpg');
