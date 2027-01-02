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
const label=p=>(p.no?"Post "+p.no+" · ":"")+p.category;
// "delete post 2" or "delete post 1, 2, 3": gives the list of post numbers
const command=()=>{const m=/^\s*delete\s+posts?((?:[\s,#&\d]|and)+)$/i.exec($("q").value);
  const list=m&&[...new Set((m[1].match(/\d+/g)||[]).map(Number))];return list&&list.length?list:null};
// Reactions. They stay hidden until the Apps Script answers with counts (see reactions.gs).
const faces={like:["👍","Like"],love:["❤️","Love"],haha:["😂","Haha"],wow:["😮","Wow"],dislike:["👎","Dislike"]};
let counts=null,mine={},busy=false;
try{mine=JSON.parse(localStorage.getItem("mf-reactions"))||{}}catch(e){}
const ask=async body=>(await fetch(API_URL,{method:"POST",body:JSON.stringify(body)})).json();
function paint(bar){
  const id=bar.dataset.id;
  bar.replaceChildren(...Object.entries(faces).map(([k,[icon,word]])=>{
    const n=(counts[id]||{})[k]||0,b=el("button",icon+(n?" "+n:""));
    b.type="button";b.setAttribute("aria-label",word+", "+n);b.setAttribute("aria-pressed",mine[id]===k);b.title=word;
    b.onclick=()=>react(id,k);return b}));
}
const repaint=id=>document.querySelectorAll(".rx").forEach(x=>{if(x.dataset.id===id)paint(x)});
function reactBar(p){const bar=el("div","","rx");bar.dataset.id=p.id;paint(bar);return bar}
// one reaction per notice on each device; tap it again to take it back
async function react(id,kind){
  if(busy)return;busy=true;
  const old=mine[id]||"",now=old===kind?"":kind,before={...counts[id]},next={...before};
  if(old)next[old]=Math.max(0,(next[old]||0)-1);
  if(now)next[now]=(next[now]||0)+1;
  counts[id]=next;mine[id]=now;repaint(id);
  try{
    const r=await ask({action:"react",id,add:now,remove:old});
    if(!r.ok)throw new Error(r.error);
    counts[id]=r.counts;
    try{localStorage.setItem("mf-reactions",JSON.stringify(mine))}catch(e){}
  }catch(e){counts[id]=before;mine[id]=old}
  repaint(id);busy=false;
}
async function loadReactions(){
  try{const r=await ask({action:"reactions"});if(r.ok&&r.counts){counts=r.counts;if(posts.length)draw()}}catch(e){}
}
// The card shows the small copy first, then swaps in the sharp photo once the card is near the screen.
const sharp=new Map();
const near=new IntersectionObserver(list=>list.forEach(async({isIntersecting,target})=>{
  if(!isIntersecting)return;near.unobserve(target);
  const id=target.dataset.id;
  if(!sharp.has(id))sharp.set(id,fetch(API_URL+"?id="+id+"&n=0").then(r=>r.json()).then(r=>r.photo).catch(()=>{sharp.delete(id)}));
  const photo=await sharp.get(id);if(photo)target.src=photo;
}),{rootMargin:"300px"});
function draw(){
  near.disconnect();
  const q=/^\s*delete/i.test($("q").value)?"":$("q").value.toLowerCase(), c=$("cat").value;
  const list=posts.filter(p=>(!c||p.category===c)&&["#"+p.no,p.title,p.details,p.area].join(" ").toLowerCase().includes(q));
  $("board").replaceChildren(...list.map(p=>{
    const a=el("article","",String(p.category).split(" ")[0]);
    const tear=el("div","","tear");tear.append(el("span",p.name+", 📍 "+p.area));
    const btns=el("div","","btns");
    if(p.id)btns.append(availButton(p));
    if(p.id){const rep=el("button","Report");rep.onclick=()=>report(p);btns.append(rep)}
    let n=String(p.phone).replace(/\D/g,"");
    if(n){n=n.replace(/^0/,"27");const b=el("button","Show number");btns.append(b);b.onclick=()=>{const w=el("a","WhatsApp "+p.phone);w.href="https://wa.me/"+n;w.target="_blank";w.rel="noopener";b.replaceWith(w)}}
    if(p.thumbs&&p.thumbs.length){
      const shot=el("div","","shot"),big=el("img");big.src=p.thumbs[0];big.alt=p.title;shot.append(big);
      if(p.id&&API_URL){big.dataset.id=p.id;near.observe(big)}
      if(p.thumbs.length>1){const t=el("div","","thumbs");p.thumbs.forEach((src,i)=>{const m=el("img");m.src=src;m.alt="Photo "+(i+1);t.append(m)});shot.append(t)}
      a.append(shot);
    }
    a.append(el("small",label(p)),el("h2",p.title),el("div",p.price,"price"),el("p",p.details));
    a.append(tear);
    if(p.id&&counts)a.append(reactBar(p));
    a.append(btns);
    a.tabIndex=0;
    a.onclick=e=>{if(!e.target.closest("button,a"))openPost(p,a,Math.max(0,[...a.querySelectorAll(".thumbs img")].indexOf(e.target)))};
    a.onkeydown=e=>{if(e.key==="Enter"&&e.target===a)openPost(p,a,0)};
    return a}));
  $("status").textContent=!API_URL?"Preview mode: these are example notices.":list.length?"":"No notices match. Fly the first one.";
}
// Everyone sees Available or Sold; the script lets only the poster change it
function availButton(p){
  const b=el("button",p.sold?"❌ Sold":"✅ Available","avail");b.type="button";
  b.onclick=()=>{
    const go=()=>setSold(p,!p.sold);
    if(view.open)view.close();
    if(token)return go();
    $("open").onclick();pending=go;
    if(!$("msg").textContent)$("msg").textContent="Only the person who posted this can change it. Sign in with that account.";
  };
  return b;
}
async function setSold(p,sold){
  if(!confirm(sold?"Mark this notice as sold?":"Mark this notice as available again?"))return;
  try{
    const r=await ask({action:"sold",id:p.id,sold,token});
    if(!r.ok)throw new Error(r.error);
    await load();
  }catch(err){alert("Not changed: "+err.message)}
}
// Tapping a notice zooms it open: picture on one side, the seller's details on the other.
const view=$("view");let from=null;
const still=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
function zoom(card,back){
  if(still()||!card||!card.isConnected)return null;
  const a=card.getBoundingClientRect(),b=view.getBoundingClientRect();
  const small={transform:`translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(${a.width/b.width},${a.height/b.height})`,opacity:.3};
  const full={transform:"none",opacity:1};
  return view.animate(back?[full,small]:[small,full],{duration:back?250:380,easing:"cubic-bezier(.2,.8,.2,1)"});
}
function closePost(){
  const z=zoom(from,true),done=()=>{view.close();if(z)z.cancel()};
  z?z.onfinish=done:done();
}
function openPost(p,card,start){
  from=card;
  const pics=p.thumbs||[],left=el("div","","pic"),right=el("div","","info");
  const x=el("button","×","x");x.setAttribute("aria-label","Close");x.onclick=closePost;
  if(pics.length){
    const big=el("img","","main");big.alt=p.title;let now=0;
    const row=el("div","","row");
    const show=async i=>{
      now=i;big.src=pics[i];
      [...row.children].forEach((c,n)=>c.setAttribute("aria-current",n===i));
      try{const r=await (await fetch(API_URL+"?id="+p.id+"&n="+i)).json();if(r.photo&&now===i)big.src=r.photo}catch{}
    };
    left.append(big);
    if(pics.length>1){pics.forEach((src,i)=>{const b=el("button"),m=el("img");m.src=src;m.alt="Photo "+(i+1);b.append(m);b.onclick=()=>show(i);row.append(b)});left.append(row)}
    show(start||0);
  }else left.append(el("div",p.title,"nopic"));
  right.append(el("small",label(p)),el("h2",p.title),el("div",p.price,"price"),el("p",p.details));
  const who=el("dl");
  [["Posted by",p.name],["Area","📍 "+p.area]].forEach(([k,v])=>who.append(el("dt",k),el("dd",v)));
  right.append(who);
  if(p.id)right.append(availButton(p));
  if(p.id&&counts)right.append(reactBar(p));
  let n=String(p.phone).replace(/\D/g,"");
  if(n){n=n.replace(/^0/,"27");const b=el("button","Show number","go");
    b.onclick=()=>{const w=el("a","WhatsApp "+p.phone,"go");w.href="https://wa.me/"+n;w.target="_blank";w.rel="noopener";b.replaceWith(w)};right.append(b)}
  if(p.id){const r=el("button","Report","rep");r.onclick=()=>report(p);right.append(r)}
  view.replaceChildren(x,left,right);
  view.showModal();right.scrollTop=0;zoom(card,false);
}
view.onclick=e=>{if(e.target===view)closePost()};
view.oncancel=e=>{e.preventDefault();closePost()};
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
  // Show the notices from the last visit at once, then fetch the latest in the background
  if(!posts.length){
    try{posts=JSON.parse(localStorage.getItem("mf-posts"))||[];if(posts.length)draw()}catch(e){posts=[]}
  }
  loadReactions();
  try{
    const fresh=await (await fetch(API_URL)).json(),text=JSON.stringify(fresh);
    const changed=text!==JSON.stringify(posts)||!posts.length;
    posts=fresh;if(changed)draw();
    try{localStorage.setItem("mf-posts",text)}catch(e){}
  }catch{$("status").textContent="Notices could not load. Check your connection and refresh."}
}
$("q").oninput=$("cat").oninput=draw;
let pending=null;
async function removePosts(list){
  const name=(list.length>1?"posts ":"post ")+list.join(", ");
  if(!confirm("Delete "+name+"?"))return;
  const done=[],failed=[];
  for(const no of list){
    $("status").textContent="Deleting post "+no+"…";
    try{
      const r=await ask({action:"delete",no,token});
      if(!r.ok)throw new Error(r.error);
      done.push(no);
    }catch(err){failed.push("Post "+no+": "+err.message)}
  }
  $("q").value="";await load();
  alert([done.length?"Deleted: "+done.join(", "):"",failed.length?"Not deleted:\n"+failed.join("\n"):""].filter(Boolean).join("\n"));
}
// The owner types "delete post 12" in the search bar and presses Enter
$("q").onkeydown=e=>{
  const list=command();if(e.key!=="Enter"||!list)return;
  if(token)return removePosts(list);
  $("open").onclick();pending=()=>removePosts(list);
  if(!$("msg").textContent)$("msg").textContent="Sign in with the owner account to delete.";
};
$("open").onclick=()=>{
  pending=null;
  // Not showModal(): that would hide reCAPTCHA's picture challenge behind the form.
  dlg.show();behind(true);$("msg").textContent="";
  if(token)return;
  if(!CLIENT_ID||!window.google){$("msg").textContent="Google sign-in is not ready. Check the setup, then refresh.";return}
  google.accounts.id.initialize({client_id:CLIENT_ID,callback:r=>{token=r.credential;$("signin").hidden=true;form.hidden=false;if(pending){dlg.close();const f=pending;pending=null;f()}}});
  google.accounts.id.renderButton($("gbtn"),{theme:"outline",size:"large"});
};
// The page behind the form cannot be clicked or tabbed to while the form is open; Escape closes it.
const behind=on=>document.querySelectorAll("body>header,body>main,body>footer").forEach(e=>e.inert=on);
dlg.addEventListener("close",()=>behind(false));
dlg.addEventListener("keydown",e=>{if(e.key==="Escape")dlg.close()});
// trims every answer and writes the price as "R450"
function clean(data){
  const o=Object.fromEntries([...data].map(([k,v])=>[k,v.trim()]));
  if(o.price)o.price="R"+o.price.replace(/^R\s*/,"");
  return o;
}
// Thank-you window with confetti, like the one on the Funi Spani contact form
function thanks(){
  const d=el("dialog");d.id="thanks";
  const ok=el("button","OK","go");ok.type="button";ok.onclick=()=>d.close();
  d.append(el("div","✓","tick"),el("h2","Thank you!"),el("p","We’ve received your notice. It will appear once we have approved it."),ok);
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();
  if(still())return;
  for(let i=0;i<60;i++){const c=el("i","","confetti"),a=Math.random()*6.283,r=70+Math.random()*130;
    c.style.cssText=`--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;background:${["#ffc94a","#0b5d41","#35c27a","#fff"][i%4]}`;
    d.append(c);setTimeout(()=>c.remove(),1500)}
}
form.onsubmit=async e=>{
  e.preventDefault();$("send").disabled=true;$("msg").textContent="Publishing…";
  try{
    const files=[...$("pics").files];
    if(files.length>3)throw new Error("Choose 3 photos or fewer.");
    const photos=[],thumbs=[];
    for(const f of files){photos.push(await shrink(f,900,48000));thumbs.push(await shrink(f,120,6000))}
    const r=await (await fetch(API_URL,{method:"POST",body:JSON.stringify({token,photos,thumbs,...clean(new FormData(form))})})).json();
    if(!r.ok)throw new Error(r.error);
    form.reset();$("msg").textContent="";dlg.close();thanks();load();
  }catch(err){$("msg").textContent="Not published: "+err.message}
  $("send").disabled=false;
};
load();
