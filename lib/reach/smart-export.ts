import {graphicSizes, type GraphicConfig} from "./graphic.ts";
import {strToU8,zipSync} from "fflate";

/** Platform defaults are editable export profiles, not platform requirements. */
export const defaultExportProfiles = {
  Facebook: {width:1080,height:1350}, Instagram: {width:1080,height:1350},
  "TikTok Photo": {width:1080,height:1350}, "TikTok Video": {width:1080,height:1920},
  "YouTube Community": {width:1080,height:1080},
} as const;
export type ExportProfile = {width:number;height:number;safeTop:number;safeRight:number;safeBottom:number;safeLeft:number};
export type ContainedPlacement = {x:number;y:number;width:number;height:number;scale:number};

/** Preserve every pixel of the composition and its aspect ratio within the safe area. */
export function containComposition(sourceWidth:number,sourceHeight:number,profile:ExportProfile):ContainedPlacement {
 const {width,height,safeTop,safeRight,safeBottom,safeLeft}=profile;
 if(![sourceWidth,sourceHeight,width,height,safeTop,safeRight,safeBottom,safeLeft].every(Number.isFinite)||![sourceWidth,sourceHeight,width,height].every(x=>Number.isInteger(x)&&x>0&&x<=10000)||![safeTop,safeRight,safeBottom,safeLeft].every(x=>x>=0&&x<0.5)||safeLeft+safeRight>=1||safeTop+safeBottom>=1)throw Error("Profilul de export sau zona de siguranță este invalidă.");
 const availableWidth=width*(1-safeLeft-safeRight),availableHeight=height*(1-safeTop-safeBottom);
 const scale=Math.min(availableWidth/sourceWidth,availableHeight/sourceHeight),w=sourceWidth*scale,h=sourceHeight*scale;
 return {x:width*safeLeft+(availableWidth-w)/2,y:height*safeTop+(availableHeight-h)/2,width:w,height:h,scale};
}
export function placementForGraphic(config:GraphicConfig,profile:ExportProfile):ContainedPlacement {
 const size=graphicSizes[config.format];if(!size)throw Error("Formatul compoziției este invalid.");return containComposition(size[0],size[1],profile);
}

/** Local render keeps the source canvas immutable and scales both axes equally. */
export function renderContainedComposition(source:HTMLCanvasElement,target:HTMLCanvasElement,profile:ExportProfile,background:string):void {
 if(!/^#[0-9a-f]{6}$/i.test(background))throw Error("Fundal invalid.");
 const p=containComposition(source.width,source.height,profile);target.width=profile.width;target.height=profile.height;
 const ctx=target.getContext("2d");if(!ctx)throw Error("Exportul nu este disponibil.");ctx.fillStyle=background;ctx.fillRect(0,0,target.width,target.height);ctx.drawImage(source,p.x,p.y,p.width,p.height);
}

export type ExportPackageEntry={platform:keyof typeof defaultExportProfiles;slides:Uint8Array[];title:string;caption:string;hashtags:string};
/** Build a UTF-8 archive locally. Filenames are deterministic and ordered. */
export function buildExportArchive(entries:ExportPackageEntry[]):Uint8Array {
 if(!entries.length||entries.length>5||new Set(entries.map(e=>e.platform)).size!==entries.length)throw Error("Alege platforme distincte.");
 const files:Record<string,Uint8Array>={};
 for(const entry of entries){
  if(!Object.hasOwn(defaultExportProfiles,entry.platform)||!Array.isArray(entry.slides)||entry.slides.length<1||entry.slides.length>10||entry.slides.some(x=>!(x instanceof Uint8Array)||!x.length)||![entry.title,entry.caption,entry.hashtags].every(x=>typeof x==="string"&&x.length<=6000))throw Error("Materialele de export sunt invalide.");
  const folder=entry.platform.replace(/ /g,"-");entry.slides.forEach((slide,index)=>{files[`${folder}/slide-${String(index+1).padStart(2,"0")}.png`]=slide});
  files[`${folder}/continut.txt`]=strToU8(`Titlu:\n${entry.title}\n\nCaption:\n${entry.caption}\n\nHashtaguri:\n${entry.hashtags}\n`);
 }
 return zipSync(files,{level:0});
}
