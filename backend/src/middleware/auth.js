import { supabaseAdminSafe } from "../config/supabase.js";
export async function requireAuth(req,res,next){
 const [scheme,token]=(req.headers.authorization||"").split(" ");
 if(scheme!=="Bearer"||!token)return res.status(401).json({error:"Authentication required."});
 const {data,error}=await supabaseAdminSafe.auth.getUser(token);
 if(error||!data.user)return res.status(401).json({error:"Invalid or expired access token."});
 if(data.user.app_metadata?.suspended===true)return res.status(403).json({error:"This account has been suspended. Contact support."});
 req.user=data.user;req.accessToken=token;return next();
}
export function requireAdmin(req,res,next){
 if(req.user?.app_metadata?.role!=="admin")return res.status(403).json({error:"Administrator access required."});
 return next();
}
