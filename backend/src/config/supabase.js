import { createClient } from "@supabase/supabase-js";
import { env } from "./env.js";
const opts={auth:{autoRefreshToken:false,persistSession:false}};
export const supabaseAdminSafe=createClient(env.SUPABASE_URL,env.SUPABASE_PUBLISHABLE_KEY,opts);
export const supabaseRoot=env.SUPABASE_SERVICE_ROLE_KEY?createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,opts):null;
export function createUserClient(accessToken){return createClient(env.SUPABASE_URL,env.SUPABASE_PUBLISHABLE_KEY,{...opts,global:{headers:{Authorization:`Bearer ${accessToken}`}}});}
