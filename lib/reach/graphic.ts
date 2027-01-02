export const graphicSizes = {"4:5":[1080,1350],"9:16":[1080,1920],"1:1":[1080,1080]} as const;
export type GraphicConfig={format:keyof typeof graphicSizes;text:string;background:string;foreground:string;fontSize:number;textX:number;textY:number;textOpacity:number;imageX:number;imageY:number;imageScale:number;logoX:number;logoY:number;logoWidth:number;logoOpacity:number;imageOpacity:number;showLogo:boolean;showImage:boolean;symbol:"none"|"line"|"star"};
export const defaultGraphic:GraphicConfig={format:"4:5",text:"",background:"#29113d",foreground:"#f2d18a",fontSize:64,textX:50,textY:40,textOpacity:100,imageX:50,imageY:50,imageScale:100,logoX:50,logoY:12,logoWidth:20,logoOpacity:100,imageOpacity:65,showLogo:true,showImage:false,symbol:"line"};
export function graphicLinksValid(text:string):boolean {
 const matches=text.match(/(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?:\/[^\s]*)?/gi) ?? [];
 return matches.every(link=>/^(?:https?:\/\/)?cibero\.delivery\/?$/i.test(link.replace(/[),.;!?]+$/g,"")));
}
export function validateGraphic(value:unknown):GraphicConfig {
 if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Configurație invalidă.");const v=value as Record<string,unknown>;
 const keys=Object.keys(defaultGraphic).sort().join(",");if(Object.keys(v).sort().join(",")!==keys)throw Error("Configurație invalidă.");
 if(typeof v.format!=="string"||!Object.hasOwn(graphicSizes,v.format)||typeof v.text!=="string"||v.text.length>1000||!graphicLinksValid(v.text))throw Error("Text sau format invalid.");
 if(typeof v.background!=="string"||!/^#[0-9a-f]{6}$/i.test(v.background)||typeof v.foreground!=="string"||!/^#[0-9a-f]{6}$/i.test(v.foreground))throw Error("Culoare invalidă.");
 for(const name of ["textX","textY","textOpacity","imageX","imageY","logoX","logoY","logoWidth","logoOpacity","imageOpacity"]){if(typeof v[name]!=="number"||!Number.isFinite(v[name])||(v[name] as number)<0||(v[name] as number)>100)throw Error("Parametru invalid.");}
 if(typeof v.imageScale!=="number"||!Number.isFinite(v.imageScale)||v.imageScale<25||v.imageScale>200)throw Error("Scară invalidă.");
 if(typeof v.fontSize!=="number"||!Number.isFinite(v.fontSize)||v.fontSize<20||v.fontSize>150||typeof v.showLogo!=="boolean"||typeof v.showImage!=="boolean"||!["none","line","star"].includes(String(v.symbol)))throw Error("Parametru invalid.");
 return v as GraphicConfig;
}

/** Wrap without altering or silently dropping any character. */
export function wrapGraphicText(text:string,maxWidth:number,measure:(value:string)=>number):string[] {
 if(maxWidth<=0) throw Error("Spațiu insuficient pentru text."); const lines:string[]=[];
 for(const paragraph of text.split("\n")){ if(!paragraph){lines.push("");continue;} let line=""; for(const word of paragraph.split(/\s+/)){const next=line?line+" "+word:word;if(measure(next)<=maxWidth){line=next;continue;}if(line){lines.push(line);line="";}let chunk="";for(const char of Array.from(word)){if(measure(chunk+char)>maxWidth){if(!chunk)throw Error("Spațiu insuficient pentru text.");lines.push(chunk);chunk=char;}else chunk+=char;}line=chunk;}lines.push(line); } return lines;
}
