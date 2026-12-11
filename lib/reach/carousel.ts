import { defaultGraphic, validateGraphic, type GraphicConfig } from "./graphic.ts";
export type CarouselSlide = { id: string; locked: boolean; imageDesignId: string | null; config: GraphicConfig };
export type Carousel = { version: 1; sourceId: string; title: string; slides: CarouselSlide[] };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function validateCarousel(value: unknown): Carousel {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Carousel invalid.");
  const item = value as Record<string, unknown>;
  if (Object.keys(item).sort().join(",") !== "slides,sourceId,title,version" || item.version !== 1 || typeof item.sourceId !== "string" || !uuid.test(item.sourceId) || typeof item.title !== "string" || item.title.trim().length < 2 || item.title.length > 200 || !Array.isArray(item.slides) || item.slides.length < 3 || item.slides.length > 10) throw Error("Carousel invalid.");
  const ids = new Set<string>();
  const slides = item.slides.map(raw => {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error("Slide invalid.");
    const slide = raw as Record<string, unknown>;
    if (Object.keys(slide).sort().join(",") !== "config,id,imageDesignId,locked" || typeof slide.id !== "string" || !uuid.test(slide.id) || ids.has(slide.id) || typeof slide.locked !== "boolean" || (slide.imageDesignId !== null && (typeof slide.imageDesignId !== "string" || !uuid.test(slide.imageDesignId)))) throw Error("Slide invalid.");
    ids.add(slide.id); const config=validateGraphic(slide.config); if(config.showImage && !slide.imageDesignId) throw Error("Alege o imagine salvată."); return {id:slide.id,locked:slide.locked,imageDesignId:slide.imageDesignId as string | null,config};
  });
  const result: Carousel = {version:1,sourceId:item.sourceId,title:item.title.trim(),slides};
  if (JSON.stringify(result).length > 19000) throw Error("Carouselul depășește spațiul disponibil.");
  return result;
}
export function checkLockedSlides(previous: Carousel, next: Carousel): boolean {
  if (previous.sourceId !== next.sourceId) return false;
  return previous.slides.filter(s => s.locked).every(old => {
    const current=next.slides.find(s => s.id === old.id);
    // Unlocking is a separate explicit operation; all content must stay unchanged.
    return !!current && current.imageDesignId === old.imageDesignId && JSON.stringify(current.config) === JSON.stringify(old.config);
  });
}
/** Deterministic storyboard; never discards words or makes an AI request. */
export function storyboard(source:string,count:number,makeId:()=>string):CarouselSlide[] {
  if (!Number.isInteger(count) || count < 3 || count > 10 || !source.trim()) throw Error("Alege între 3 și 10 slide-uri și un text aprobat.");
  const words=source.trim().split(/\s+/u); if(words.length < count) throw Error("Textul este prea scurt pentru numărul de slide-uri ales.");
  const result:CarouselSlide[]=[];let cursor=0;
  for(let i=0;i<count;i++){
    const remaining=count-i, available=words.length-cursor, target=Math.ceil(available/remaining), maxTake=available-(remaining-1);
    let take=Math.min(target,maxTake), best=Infinity;
    if(remaining>1){const low=Math.max(1,Math.floor(target*.6)), high=Math.min(maxTake,Math.ceil(target*1.4));for(let candidate=low;candidate<=high;candidate++){if(/[.!?…]["”'»)]*$/u.test(words[cursor+candidate-1])){const distance=Math.abs(candidate-target);if(distance<best){take=candidate;best=distance}}}}
    const text=words.slice(cursor,cursor+take).join(" ");cursor+=take;
    if(text.length > 1000) throw Error("Textul nu încape. Alege mai multe slide-uri sau scurtează textul aprobat.");
    result.push({id:makeId(),locked:false,imageDesignId:null,config:{...defaultGraphic,text,textX:[50,44,56,50,44][i%5],textY:[30,42,34,48,38][i%5],fontSize:[64,58,68,56,62][i%5],logoX:[50,18,82,50,18][i%5],symbol:i%3===0?"star":i%3===1?"line":"none"}});
  }
  return result;
}
