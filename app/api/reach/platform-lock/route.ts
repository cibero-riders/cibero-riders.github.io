import {NextResponse} from "next/server";
import {getReachAdmin} from "@/lib/reach/access";
import {platforms} from "@/lib/reach/ai-selection";
export const dynamic="force-dynamic";
export async function POST(request:Request){
 const access=await getReachAdmin();if(!access)return NextResponse.json({error:"Autentificare necesară."},{status:401});if(access.kind!=="admin")return NextResponse.json({error:"Acces interzis."},{status:403});
 try{const raw:unknown=await request.json();if(!raw||typeof raw!=="object"||Array.isArray(raw))throw Error();const v=raw as Record<string,unknown>;if(Object.keys(v).sort().join(",")!=="id,locked,platform"||typeof v.id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v.id)||typeof v.platform!=="string"||!platforms.includes(v.platform as typeof platforms[number])||typeof v.locked!=="boolean")throw Error();
 const result=await access.supabase.rpc("set_reach_platform_lock",{p_id:v.id,p_platform:v.platform,p_locked:v.locked});if(result.error){if(result.error.code==="PGRST202")return NextResponse.json({error:"Protecția persistentă pentru blocarea platformelor nu este disponibilă în acest mediu."},{status:503});return NextResponse.json({error:"Blocarea nu a putut fi modificată. Verifică starea draftului și structura textelor."},{status:409})}
 if(!Array.isArray(result.data)||result.data.some((x:unknown)=>typeof x!=="string"||!platforms.includes(x as typeof platforms[number])))throw Error();return NextResponse.json({locks:result.data});
 }catch{return NextResponse.json({error:"Cerere invalidă."},{status:400})}
}
