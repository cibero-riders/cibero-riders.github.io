/* Publish the existing courier source in HTML, without a crawler-only copy. */
const fs = require('node:fs');
const path = require('node:path');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'homepage-test/courier-content.html'),'utf8');
const main=source.match(/<main id="acasa">([\s\S]*?)<\/main>/)?.[1];
if(!main)throw Error('Courier source main is missing');
const about=main.match(/<section id="despre-noi"[\s\S]*?<\/section>/)?.[0];
if(!about)throw Error('About source is missing');
const fleetAbout=about.replace('id="despre-noi"','id="despre-noi-flota"').replaceAll('home-about-title','home-about-title-flota');
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function replaceBlock(name, content) {
  const start=`<!-- ${name}:start -->`, end=`<!-- ${name}:end -->`;
  const from=html.indexOf(start), to=html.indexOf(end);
  if(from<0||to<from)throw Error(`Missing ${name} boundary`);
  html=html.slice(0,from+start.length)+content+html.slice(to);
}
replaceBlock('courier-content',main);
replaceBlock('fleet-about',fleetAbout);
fs.writeFileSync(path.join(root,'index.html'),html);
console.log('Synchronized visible courier and About source into homepage HTML.');
