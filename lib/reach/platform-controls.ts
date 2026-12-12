import { editorialLengths, editorialVibes, canRequestLength } from "./creative-flow.ts";
import { platforms, type AiSelection } from "./ai-selection.ts";
export type PlatformName=AiSelection["platforms"][number];
export type EditorialControl={length:string;vibe:string;customVibe:string;instructions:string};
export type PlatformSettings={global:EditorialControl;overrides:Partial<Record<PlatformName,EditorialControl>>};
export const defaultPlatformSettings:PlatformSettings={global:{length:editorialLengths[1],vibe:"Auto",customVibe:"",instructions:""},overrides:{}};
const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==="object"&&!Array.isArray(value);
function control(value:unknown):EditorialControl{
 if(!object(value)||Object.keys(value).sort().join(",")!=="customVibe,instructions,length,vibe"||typeof value.length!=="string"||!canRequestLength(value.length)||typeof value.vibe!=="string"||!editorialVibes.includes(value.vibe as typeof editorialVibes[number])||typeof value.customVibe!=="string"||value.customVibe.length>200||typeof value.instructions!=="string"||value.instructions.length>500||(value.vibe==="Custom"&&!value.customVibe.trim()))throw Error("Setările editoriale sunt invalide.");
 return {length:value.length,vibe:value.vibe,customVibe:value.customVibe.trim(),instructions:value.instructions.trim()};
}
export function validatePlatformSettings(value:unknown):PlatformSettings{
 if(!object(value)||Object.keys(value).sort().join(",")!=="global,overrides"||!object(value.overrides))throw Error("Setările platformelor sunt invalide.");
 const overrides:PlatformSettings["overrides"]={};for(const [key,item] of Object.entries(value.overrides)){if(!platforms.includes(key as PlatformName))throw Error("Platformă invalidă.");overrides[key as PlatformName]=control(item)}
 return {global:control(value.global),overrides};
}
const maxWords:Record<string,number>={"Micro: 10–40":40,"Scurt: 40–100":100,"Mediu: 100–250":250,"Lung: 250–400":400,"Long-form: 400–800":800};
/** Estimate only: provider output is independently rejected if it exceeds 6000 characters. */
export function resolvePlatformPlan(value:unknown,selected:readonly PlatformName[]){
 const settings=validatePlatformSettings(value);if(!selected.length||selected.length>4||new Set(selected).size!==selected.length||selected.some(p=>!platforms.includes(p)))throw Error("Alege platforme valide.");
 const plan=selected.map(platform=>({platform,...(settings.overrides[platform]??settings.global)}));
 const estimated=plan.reduce((sum,item)=>sum+maxWords[item.length]*6+60,0);
 if(estimated>6000)throw Error("Combinația poate depăși limita cumulată de 6.000 de caractere. Alege lungimi mai mici sau mai puține platforme.");
 return {settings,plan,estimated};
}

const wordRanges:Record<string,readonly [number,number]>={"Micro: 10–40":[10,40],"Scurt: 40–100":[40,100],"Mediu: 100–250":[100,250],"Lung: 250–400":[250,400],"Long-form: 400–800":[400,800]};
export function platformLengthValid(text:string,length:string):boolean{const range=wordRanges[length];if(!range||!text.trim())return false;const count=text.trim().split(/\s+/u).length;return count>=range[0]&&count<=range[1]}