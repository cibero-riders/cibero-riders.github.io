/** Locate a rendered platform text without altering older/unrecognised drafts. */
export function platformTextRange(content:string, platform:string, platforms:readonly string[], materials:readonly string[] = ["Texte","Concepte vizuale","Scenarii video","Calendar editorial"]) {
  const divider="\n\n---\n\n";
  const blocks=content.split(divider);
  if(blocks.length!==platforms.length) return null;
  const index=platforms.indexOf(platform);
  if(index<0 || blocks.some((part,i)=>!part.startsWith(`${platforms[i]}\n\n`))) return null;
  const block=blocks[index], marker="\n\nTexte:\n";
  const at=block.indexOf(marker);
  if(at<0 || block.indexOf(marker,at+marker.length)>=0) return null;
  const start=at+marker.length;
  const textIndex=materials.indexOf("Texte");
  const boundaries=materials.slice(textIndex+1).map(label=>block.indexOf(`\n\n${label}:\n`,start)).filter(x=>x>=0);
  const end=boundaries.length?Math.min(...boundaries):block.length;
  const offset=blocks.slice(0,index).reduce((sum,part)=>sum+part.length+divider.length,0);
  return {start:offset+start,end:offset+end};
}

/** Replace one platform text only; other platform bytes remain unchanged. */
export function replacePlatformText(content:string,platform:string,platforms:readonly string[],materials:readonly string[],replacement:string):string {
 const range=platformTextRange(content,platform,platforms,materials);
 if(!range||!replacement.trim())throw Error("Textul platformei nu poate fi identificat în siguranță.");
 const result=content.slice(0,range.start)+replacement+content.slice(range.end);
 if(result.length>6000)throw Error("Rezultatul depășește limita cumulată de 6.000 de caractere; textul existent a fost păstrat.");
 return result;
}
