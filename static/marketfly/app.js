// PASTE YOUR TWO VALUES BETWEEN THE QUOTES
const CLIENT_ID = "382799919862-6k2f23g71oru58dn73gqfrlv5hp1fjn6.apps.googleusercontent.com";   // ends in .apps.googleusercontent.com
const API_URL = "https://script.google.com/macros/s/AKfycbzPXa_Btq29k3teUlKu_tZyR0WEbgSWuuz--4ud9vrBkE2xb071oaNRgAznN746mc0N/exec";     // ends in /exec

const $ = id => document.getElementById(id);
const dlg = $("dlg"), form = $("form");
let posts = [], token = "";
const samples = [
 {category:"For sale",title:"Example: Defy fridge",details:"Works well, small dent on the side.",price:"R1 500",area:"Tembisa",name:"Sample",phone:""},
 {category:"Wanted",title:"Example: Room to rent",details:"Looking from February, near a taxi route.",price:"",area:"Soweto",name:"Sample",phone:""},
 {category:"Services",title:"Example: Hair braiding",details:"Home visits on weekends.",price:"From R200",area:"Alexandra",name:"Sample",phone:""}];

function el(tag, text, cls){const e=document.createElement(tag);e.textContent=text||"";if(cls)e.className=cls;return e}
function draw(){
  const q=$("q").value.toLowerCase(), c=$("cat").value;
  const list=posts.filter(p=>(!c||p.category===c)&&[p.title,p.details,p.area].join(" ").toLowerCase().includes(q));
  $("board").replaceChildren(...list.map(p=>{
    const a=el("article","",String(p.category).split(" ")[0]);
    const tear=el("div","","tear");tear.append(el("span",p.name+", "+p.area));
    let n=String(p.phone).replace(/\D/g,"");
    if(n){n=n.replace(/^0/,"27");const b=el("button","Show number");b.onclick=()=>{const w=el("a","WhatsApp "+p.phone);w.href="https://wa.me/"+n;w.target="_blank";w.rel="noopener";b.replaceWith(w)};tear.append(b)}
    const rep=el("button","Report");rep.onclick=()=>report(p);
    a.append(el("small",p.category),el("h2",p.title),el("div",p.price,"price"),el("p",p.details));
    if(p.thumbs&&p.thumbs.length){const t=el("div","","thumbs");p.thumbs.forEach((src,i)=>{const m=el("img");m.src=src;m.alt="Photo "+(i+1);m.tabIndex=0;m.onclick=()=>enlarge(p,i,src);m.onkeydown=e=>{if(e.key==="Enter")m.onclick()};t.append(m)});a.append(t)}
    a.append(tear);
    if(p.id)a.append(rep);
    return a}));
  $("status").textContent=!API_URL?"Preview mode: these are example notices.":list.length?"":"No notices match. Post the first one.";
}
async function enlarge(p,i,src){
  $("big").src=src;$("view").showModal();
  try{const r=await (await fetch(API_URL+"?id="+p.id+"&n="+i)).json();if(r.photo&&$("view").open)$("big").src=r.photo}catch{}
}
// Shrinks a photo so it fits in one Sheet cell
async function shrink(file,size,limit){
  const img=await createImageBitmap(file,{imageOrientation:"from-image"});
  for(;;size*=.8){
    const k=Math.min(1,size/Math.max(img.width,img.height)),c=document.createElement("canvas");
    c.width=Math.max(1,img.width*k);c.height=Math.max(1,img.height*k);
    const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
    const url=c.toDataURL("image/jpeg",.7);
    if(url.length<=limit)return url;
  }
}
async function report(p){
  const reason=prompt("What is wrong with this notice?");
  if(!reason)return;
  try{
    const r=await (await fetch(API_URL,{method:"POST",body:JSON.stringify({action:"report",id:p.id,reason})})).json();
    alert(r.ok?"Thank you. The report was sent.":r.error);
  }catch{alert("The report was not sent. Try again.")}
}
async function load(){
  if(!API_URL){posts=samples;return draw()}
  try{posts=await (await fetch(API_URL)).json();draw()}
  catch{$("status").textContent="Notices could not load. Check your connection and refresh."}
}
$("q").oninput=$("cat").oninput=draw;
$("open").onclick=()=>{
  dlg.showModal();$("msg").textContent="";
  if(token)return;
  if(!CLIENT_ID||!window.google){$("msg").textContent="Google sign-in is not ready. Check the setup, then refresh.";return}
  google.accounts.id.initialize({client_id:CLIENT_ID,callback:r=>{token=r.credential;$("signin").hidden=true;form.hidden=false}});
  google.accounts.id.renderButton($("gbtn"),{theme:"outline",size:"large"});
};
form.onsubmit=async e=>{
  e.preventDefault();$("send").disabled=true;$("msg").textContent="Publishing…";
  try{
    const files=[...$("pics").files];
    if(files.length>3)throw new Error("Choose 3 photos or fewer.");
    const photos=[],thumbs=[];
    for(const f of files){photos.push(await shrink(f,900,48000));thumbs.push(await shrink(f,120,6000))}
    const r=await (await fetch(API_URL,{method:"POST",body:JSON.stringify({token,photos,thumbs,...Object.fromEntries(new FormData(form))})})).json();
    if(!r.ok)throw new Error(r.error);
    form.reset();$("msg").textContent="Published.";load();
  }catch(err){$("msg").textContent="Not published: "+err.message}
  $("send").disabled=false;
};
load();
