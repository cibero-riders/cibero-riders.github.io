import { NextResponse } from "next/server";
import { getReachAdmin } from "@/lib/reach/access";
import { checkLockedSlides, validateCarousel } from "@/lib/reach/carousel";
export const dynamic = "force-dynamic";
const category="narrative-carousel-v1";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function GET(request:Request){
 const a=await getReachAdmin();if(!a)return NextResponse.json({error:"Autentificare necesară."},{status:401});if(a.kind!=="admin")return NextResponse.json({error:"Acces interzis."},{status:403});
 const sourceId=new URL(request.url).searchParams.get("sourceId");if(!sourceId||!uuid.test(sourceId))return NextResponse.json({error:"Sursă invalidă."},{status:400});
 const r=await a.supabase.from("reach_content").select("id,title,body,updated_at").eq("category",category).contains("tags",[`editorial:${sourceId}`]).order("updated_at",{ascending:false}).limit(30);
 return r.error?NextResponse.json({error:"Carouselurile nu sunt disponibile."},{status:503}):NextResponse.json({carousels:r.data});
}
export async function POST(request:Request){
 const a=await getReachAdmin();if(!a)return NextResponse.json({error:"Autentificare necesară."},{status:401});if(a.kind!=="admin")return NextResponse.json({error:"Acces interzis."},{status:403});
 try{
  const raw:unknown=await request.json();if(!raw||typeof raw!=="object"||Array.isArray(raw))throw Error();const v=raw as Record<string,unknown>;
  if(Object.keys(v).some(k=>!["id","expectedUpdatedAt","carousel"].includes(k)) || (v.id!==undefined&&(typeof v.id!=="string"||!uuid.test(v.id))) || (v.id!==undefined && typeof v.expectedUpdatedAt!=="string") || (v.id===undefined && v.expectedUpdatedAt!==undefined))throw Error();
  const carousel=validateCarousel(v.carousel);
  const source=await a.supabase.from("reach_content").select("id").eq("id",carousel.sourceId).eq("category","creative-editorial-v1").eq("content_type","text").single();if(source.error||!source.data)throw Error();
  const imageIds=[...new Set(carousel.slides.map(slide=>slide.imageDesignId).filter((id):id is string=>!!id))];if(imageIds.length){const images=await a.supabase.from("reach_content").select("id,tags").eq("category","graphic-design-v1").in("id",imageIds);if(images.error||images.data?.length!==imageIds.length||images.data.some(item=>!item.tags?.some((tag:string)=>tag.startsWith("image:"))))throw Error();}
  if(v.id){const old=await a.supabase.from("reach_content").select("body,updated_at").eq("id",v.id).eq("category",category).contains("tags",[`editorial:${carousel.sourceId}`]).single();if(old.error||!old.data)throw Error();if(old.data.updated_at!==v.expectedUpdatedAt)return NextResponse.json({error:"Carouselul a fost modificat într-o altă sesiune. Reîncarcă-l."},{status:409});const previous=validateCarousel(JSON.parse(old.data.body));if(!checkLockedSlides(previous,carousel))return NextResponse.json({error:"Deblochează și salvează slide-ul înainte de a-l modifica sau șterge."},{status:409});}
  const data={title:carousel.title,body:JSON.stringify(carousel),category,content_type:"text",tags:[`editorial:${carousel.sourceId}`],updated_by:a.user.id};
  const query=v.id?a.supabase.from("reach_content").update(data).eq("id",v.id).eq("category",category).eq("updated_at",v.expectedUpdatedAt):a.supabase.from("reach_content").insert({...data,created_by:a.user.id});
  const result=await query.select("id,title,body,updated_at").maybeSingle();if(result.error)throw Error();if(!result.data)return NextResponse.json({error:"Carouselul a fost modificat într-o altă sesiune. Reîncarcă-l."},{status:409});return NextResponse.json({carousel:result.data});
 }catch{return NextResponse.json({error:"Carouselul nu a putut fi salvat. Verifică sursa și conținutul."},{status:400});}
}
