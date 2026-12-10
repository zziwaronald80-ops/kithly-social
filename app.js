const SUPABASE_URL = "https://somnurfizvwfnvbfnunr.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_AcpaPfcQQzfbxFEx2gBLsQ_VdY9-ZfW";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.startsWith("PASTE_");
const db = configured && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = id => document.getElementById(id);
let mode = "login", selectedFile = null, currentUser = null;

function setStatus(message){ $("status").textContent = message; }
function openAuth(next){ mode=next; $("authTitle").textContent=next==="signup"?"Create your Kithly account":"Welcome back"; $("authHint").textContent=next==="signup"?"Join the community and set up your profile.":"Log in to your Kithly account."; $("nameWrap").classList.toggle("hidden",next!=="signup"); $("authSubmit").textContent=next==="signup"?"Create account":"Log in"; $("authMessage").textContent=""; $("authDialog").showModal(); }
$("authOpen").onclick=()=>openAuth("login"); $("signupOpen").onclick=()=>openAuth("signup"); $("rightSignup").onclick=()=>openAuth("signup");
$("switchAuth").onclick=e=>{if(e.target.closest("button"))openAuth(mode==="login"?"signup":"login")};
$("mediaInput").onchange=e=>{selectedFile=e.target.files[0]||null;$("mediaName").textContent=selectedFile?selectedFile.name:"Be kind. Share responsibly.";$("mediaPreview").innerHTML="";if(selectedFile){const url=URL.createObjectURL(selectedFile);const el=document.createElement(selectedFile.type.startsWith("video/")?"video":"img");el.src=url;if(el.tagName==="VIDEO")el.controls=true;$("mediaPreview").append(el)}};

async function refreshAuth(){
 if(!db){$("authOpen").textContent="Log in";$("signupOpen").textContent="Join Kithly";setStatus("Build ready. Add your Supabase project URL and anon key in app.js to activate accounts and live posts.");return}
 const {data:{session}}=await db.auth.getSession(); currentUser=session?.user||null;
 $("authOpen").textContent=currentUser?"Log out":"Log in"; $("signupOpen").classList.toggle("hidden",!!currentUser); $("rightSignup").classList.toggle("hidden",!!currentUser);
 if(currentUser){setStatus("Signed in as "+currentUser.email);await loadPosts()}else{setStatus("Log in or create an account to publish and interact.");await loadPosts()}
}
$("authForm").onsubmit=async e=>{
 e.preventDefault(); if(!db){$("authMessage").textContent="Supabase is not connected yet. Follow SETUP.md.";return}
 const email=$("email").value.trim(),password=$("password").value,display_name=$("displayName").value.trim();
 $("authSubmit").disabled=true;
 let result;
 if(mode==="signup") result=await db.auth.signUp({email,password,options:{data:{display_name}}});
 else result=await db.auth.signInWithPassword({email,password});
 $("authSubmit").disabled=false;
 if(result.error){$("authMessage").textContent=result.error.message;return}
 $("authMessage").textContent=mode==="signup"?"Account created. Check your email if confirmation is enabled.":"Login successful.";
 if(mode==="login"||result.data.session){setTimeout(()=>{$("authDialog").close();refreshAuth()},500)}
};
$("authOpen").addEventListener("click",async()=>{if(currentUser&&db){await db.auth.signOut();currentUser=null;refreshAuth()}});
const {data,error}=await db.from("posts").select("id,content,media_url,media_type,created_at,profiles!posts_user_id_fkey(display_name,username)").order("created_at",{ascending:false}).limit(40);
 const feed=$("feed");feed.innerHTML="";
 if(!db){feed.innerHTML='<article class="card post"><b>Welcome to Kithly.</b><p class="muted">Your social feed will appear here after Supabase is connected. The uploaded Kithly logo is already installed.</p></article>';return}
const {data,error}=await db.from("posts").select("id,content,media_url,media_type,created_at,profiles(display_name,username)").order("created_at",{ascending:false});
if(error){setStatus("Could not load posts: "+error.message);return;}
 if(!data.length){feed.innerHTML='<article class="card post">No posts yet. Be the first to share something.</article>';return}
 data.forEach(p=>feed.append(renderPost(p)));
}
function renderPost(p){
 const article=document.createElement("article");article.className="card post";
 const head=document.createElement("div");head.className="post-head";head.innerHTML='<div class="avatar">K</div>';
 const meta=document.createElement("div");const name=document.createElement("strong");name.textContent=p.profiles?.display_name||p.profiles?.username||"Kithly member";const time=document.createElement("small");time.textContent=new Date(p.created_at).toLocaleString();meta.append(name,time);head.append(meta);article.append(head);
 if(p.content){const body=document.createElement("p");body.className="post-body";body.textContent=p.content;article.append(body)}
 if(p.media_url){const media=document.createElement(p.media_type==="video"?"video":"img");media.className="post-media";media.src=p.media_url;if(media.tagName==="VIDEO")media.controls=true;article.append(media)}
 const actions=document.createElement("div");actions.className="post-actions";const like=document.createElement("button");like.textContent="♡ Like";like.onclick=()=>{if(!currentUser){openAuth("login");return}setStatus("Likes will be enabled in the next database update.")};const comment=document.createElement("button");comment.textContent="Comment";comment.onclick=()=>{if(!currentUser)openAuth("login");else setStatus("Comments are being prepared for the next build.")};actions.append(like,comment);article.append(actions);return article;
}
$("publishBtn").onclick=async()=>{
 if(!db){setStatus("Connect Supabase first using SETUP.md.");return}
 if(!currentUser){openAuth("login");return}
 const content=$("postText").value.trim();if(!content&&!selectedFile){setStatus("Write something or choose a photo/video first.");return}
 $("publishBtn").disabled=true;let media_url=null,media_type=null;
 if(selectedFile){
  if(selectedFile.size>50*1024*1024){setStatus("Media must be smaller than 50 MB.");$("publishBtn").disabled=false;return}
  const ext=selectedFile.name.split(".").pop().toLowerCase();const path=`${currentUser.id}/${Date.now()}.${ext}`;
  const upload=await db.storage.from("post-media").upload(path,selectedFile,{upsert:false});
  if(upload.error){setStatus("Upload failed: "+upload.error.message);$("publishBtn").disabled=false;return}
  media_url=db.storage.from("post-media").getPublicUrl(path).data.publicUrl;media_type=selectedFile.type.startsWith("video/")?"video":"image";
 }
 const {error}=await db.from("posts").insert({user_id:currentUser.id,content,media_url,media_type});
 $("publishBtn").disabled=false;
 if(error){setStatus("Post failed: "+error.message);return}
 $("postText").value="";$("mediaInput").value="";$("mediaPreview").innerHTML="";$("mediaName").textContent="Be kind. Share responsibly.";selectedFile=null;setStatus("Your post is live.");await loadPosts();
};
$("refreshBtn").onclick=loadPosts;
$("searchInput").oninput=()=>{const q=$("searchInput").value.toLowerCase();[...$("feed").children].forEach(el=>el.hidden=q&&!el.textContent.toLowerCase().includes(q))};
document.querySelectorAll(".nav-item").forEach(btn=>btn.onclick=()=>{document.querySelectorAll(".nav-item").forEach(x=>x.classList.remove("active"));btn.classList.add("active");$("viewTitle").textContent=btn.dataset.view==="feed"?"Your feed":btn.dataset.view==="explore"?"Explore Kithly":"My profile";if(btn.dataset.view==="profile"&&!currentUser)openAuth("login");if(btn.dataset.view==="explore")setStatus("Explore is being prepared. Search currently filters visible posts.")});
refreshAuth();
