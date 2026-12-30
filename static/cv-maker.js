(()=>{const $=id=>document.getElementById(id),KEY="cv-maker";
const T=["classic","modern","minimal","bold","timeline","executive","compact","creative"],COL=["#0b5d41","#1f4e8c","#7a1f3d","#5b3c99","#b4530a","#222222"];
const STEPS=["Design","Details","Profile","Work","Education","Skills","Download"];
const blank=()=>({t:"classic",c:COL[0],work:[{}],edu:[{}]});
let d=blank(),step=0;try{Object.assign(d,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const demo={name:"Thandi Mokoena",job:"Sales Assistant",phone:"082 000 0000",email:"thandi@example.com",town:"Johannesburg",about:"Friendly, reliable sales assistant with two years of retail experience.",work:[{a:"Sales Assistant",b:"Example Stores",c:"2024 – 2026",x:"Served customers and handled cash\nPacked and checked stock"}],edu:[{a:"National Senior Certificate",b:"Example High School",c:"2023"}],skills:"Customer service\nCash handling\nMicrosoft Word",langs:"English\nisiZulu",refs:"Available on request"};
const esc=s=>String(s||"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const lines=s=>String(s||"").split("\n").filter(x=>x.trim());
const list=s=>lines(s).length?"<ul>"+lines(s).map(x=>`<li>${esc(x)}</li>`).join("")+"</ul>":"";
const sec=(h,b)=>b?`<section><h2>${h}</h2>${b}</section>`:"";
const items=a=>a.filter(i=>i.a||i.b||i.x).map(i=>`<div class="item"><b>${esc(i.a)}</b><small>${[i.b,i.c].filter(Boolean).map(esc).join(", ")}</small>${list(i.x)}</div>`).join("");
function draw(){const empty=!d.name&&!d.about&&!d.work[0]?.a,v=empty?{...d,...demo}:d,s=$("sheet");
s.className=d.t;s.style.setProperty("--c",d.c);$("eg").hidden=!empty;
s.innerHTML=`<header>${d.photo?`<img src="${esc(d.photo)}" alt="">`:""}<div><h1>${esc(v.name)}</h1><p class="job">${esc(v.job)}</p><p>${[v.phone,v.email,v.town].filter(Boolean).map(esc).join("  |  ")}</p></div></header><div class="cols"><div class="main">${sec("Profile",v.about&&`<p>${esc(v.about)}</p>`)}${sec("Work experience",items(v.work))}${sec("Education",items(v.edu))}</div><aside>${sec("Skills",list(v.skills))}${sec("Languages",list(v.langs))}${sec("References",v.refs&&`<p>${esc(v.refs)}</p>`)}</aside></div>`;fit()}
function fit(){const w=$("sheet").parentNode.clientWidth;if(w)$("sheet").style.zoom=Math.min(1,w/794)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}draw()}
const field=(k,label,type="text",ph="")=>`<label>${label}<input type="${type}" data-k="${k}" value="${esc(d[k])}" placeholder="${ph}"></label>`;
const area=(k,label,tip)=>`<label>${label}<textarea rows="4" data-k="${k}" placeholder="${tip}">${esc(d[k])}</textarea></label>`;
const group=(g,A,B,tip)=>d[g].map((i,n)=>`<div class="box">${[["a",A],["b",B],["c","Years"]].map(([k,l])=>`<label>${l}<input data-g="${g}" data-n="${n}" data-k="${k}" value="${esc(i[k])}"></label>`).join("")}<label>${tip}<textarea rows="3" data-g="${g}" data-n="${n}" data-k="x">${esc(i.x)}</textarea></label><button type="button" class="chip" data-del="${g}" data-n="${n}">Remove</button></div>`).join("")+`<button type="button" class="chip" data-add="${g}">+ Add another</button>`;
const PH=["Hard-working and punctual school leaver looking for a first job. Quick to learn and good with people.","Experienced driver with a clean record and good knowledge of Gauteng roads.","Organised administrator who is confident with computers, filing and phone calls."];
const views=[
()=>`<h2>Choose a template</h2><div class="tpls">${T.map(t=>`<button type="button" data-t="${t}" aria-pressed="${d.t===t}"><i></i>${t[0].toUpperCase()+t.slice(1)}</button>`).join("")}</div><h2>Colour</h2>${COL.map(c=>`<button type="button" class="sw" data-c="${c}" style="background:${c}" aria-label="Colour ${c}" aria-pressed="${d.c===c}"></button>`).join("")}`,
()=>field("name","Full name")+field("job","Job you want")+field("phone","Phone","tel")+field("email","Email","email")+field("town","Town")+`<label>Photo (optional)<input type="file" id="photo" accept="image/*"></label><button type="button" class="chip" data-nophoto>Remove photo</button>`,
()=>area("about","About you","Two or three sentences")+`<p>Need a start? Tap one, then change it to fit you.</p>`+PH.map((p,n)=>`<p><button type="button" class="chip" data-ph="${n}">+</button> ${p}</p>`).join(""),
()=>`<p>Newest job first. No work yet? Add volunteering or part-time work.</p>`+group("work","Job title","Employer","What you did (one point per line)"),
()=>`<p>Newest first.</p>`+group("edu","Qualification or grade","School or college","Subjects or achievements (one per line)"),
()=>area("skills","Skills","One per line")+area("langs","Languages","One per line")+area("refs","References","Name and phone, or Available on request"),
()=>`<p>Check the preview. Then tap below and choose <b>Save as PDF</b> as the printer.</p><button type="button" class="btn" data-print>Download PDF</button><p><button type="button" class="chip" data-reset>Clear my CV</button></p>`];
function show(){$("bar").innerHTML=STEPS.map((s,n)=>`<button type="button" data-step="${n}" ${n===step?'aria-current="step"':""}>${s}</button>`).join("");
$("panel").innerHTML=views[step]();$("back").hidden=!step;$("next").hidden=step===STEPS.length-1}
$("app").addEventListener("input",e=>{const x=e.target,{k,g,n}=x.dataset;if(!k)return;(g?d[g][n]:d)[k]=x.value;save()});
$("app").addEventListener("change",async e=>{if(e.target.id!=="photo"||!e.target.files[0])return;
try{const i=await createImageBitmap(e.target.files[0]),m=Math.min(i.width,i.height),c=document.createElement("canvas");c.width=c.height=300;c.getContext("2d").drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,300,300);d.photo=c.toDataURL("image/jpeg",.85);save()}catch(x){alert("Could not open that picture. Try a JPG or PNG.")}});
$("app").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const q=b.dataset;
if(b.id==="toggle"){const p=$("wrap").classList.toggle("peek");b.textContent=p?"Back to editing":"Preview my CV";return fit()}
if("print" in q){const t=document.title;document.title=(d.name||"My")+" CV";window.print();document.title=t;return}
if(q.step)step=+q.step;else if(b.id==="next")step++;else if(b.id==="back")step--;
else if(q.t)d.t=q.t;else if(q.c)d.c=q.c;else if(q.add)d[q.add].push({});else if(q.del){d[q.del].splice(q.n,1);if(!d[q.del].length)d[q.del]=[{}]}
else if("nophoto" in q)delete d.photo;else if(q.ph)d.about=PH[q.ph];else if("reset" in q){if(!confirm("Clear everything you typed?"))return;d=blank();step=0}else return;
save();show()});
addEventListener("resize",fit);addEventListener("beforeprint",draw);show();draw()})();
