import {Router} from "express";
import {z} from "zod";
import {requireAuth} from "../middleware/auth.js";
import {createUserClient} from "../config/supabase.js";
const r=Router();r.use(requireAuth);
const schema=z.object({category:z.enum(["user","trip","safety","technical","other"]),target_id:z.string().uuid().nullable().optional(),details:z.string().trim().min(10).max(2000)});
r.post("/",async(q,s)=>{const v=schema.safeParse(q.body);if(!v.success)return s.status(400).json({error:v.error.issues[0]?.message||"Invalid report."});const db=createUserClient(q.accessToken);const {data,error}=await db.from("user_reports").insert({reporter_id:q.user.id,...v.data,target_id:v.data.target_id||null}).select("id,status,created_at").single();if(error)return s.status(400).json({error:error.message});s.status(201).json({report:data});});
r.get("/mine",async(q,s)=>{const {data,error}=await createUserClient(q.accessToken).from("user_reports").select("id,category,details,status,admin_note,created_at,reviewed_at").eq("reporter_id",q.user.id).order("created_at",{ascending:false}).limit(50);if(error)return s.status(400).json({error:error.message});s.json({reports:data||[]});});
export default r;
