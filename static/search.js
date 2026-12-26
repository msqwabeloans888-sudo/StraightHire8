const $=id=>document.getElementById(id),list=$("list"),rows=[...list.children];
const fields={q:"q",province:"p",town:"t",category:"g",days:"d",sort:"o"},params=new URLSearchParams(location.search);
const day=ago=>new Date(Date.now()+72e5-ago*864e5).toISOString().slice(0,10);
for(const [name,id] of Object.entries(fields)){const el=$(id);el.value=params.get(name)||"";if(el.selectedIndex<0)el.value=""}
if([...params.keys()].some(k=>k!=="q"))$("refine").open=true;
function filter(){
for(const o of $("t").options)o.disabled=!!(o.value&&$("p").value&&!rows.some(r=>r.dataset.t===o.value&&r.dataset.p===$("p").value));
if($("t").selectedOptions[0].disabled)$("t").value="";
const words=$("q").value.toLowerCase().split(/\s+/).filter(Boolean).map(w=>new RegExp("(^|[^a-z0-9])"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")));
let n=0;for(const li of rows){const d=li.dataset,text=(li.textContent+" "+d.p+" "+d.g+" "+d.s).toLowerCase();
const ok=d.c>=day(0)&&words.every(w=>w.test(text))&&(!$("p").value||d.p===$("p").value)&&(!$("t").value||d.t===$("t").value)&&(!$("g").value||d.g===$("g").value)&&(!$("d").value||d.d>=day(+$("d").value));
li.hidden=!ok;if(ok)n++}
const key=$("o").value?(a,b)=>b.dataset.d.localeCompare(a.dataset.d):(a,b)=>a.dataset.c.localeCompare(b.dataset.c);
list.append(...[...rows].sort(key));
$("none").hidden=n>0;$("count").textContent=n+(n===1?" job":" jobs")+" found";
const u=new URLSearchParams();for(const [name,id] of Object.entries(fields))if($(id).value.trim())u.set(name,$(id).value.trim());
history.replaceState(null,"",u.size?"?"+u:location.pathname)}
$("q").oninput=filter;for(const id of ["p","t","g","d","o"])$(id).onchange=filter;
$("clear").onclick=()=>{for(const id of Object.values(fields))$(id).value="";filter()};
filter();
function mark(href){for(const li of rows)li.classList.toggle("picked",li.querySelector("a").getAttribute("href")===href)}
list.addEventListener("click",e=>{const a=e.target.closest("a");if(!a)return;mark(a.getAttribute("href"));try{sessionStorage.setItem("picked",a.getAttribute("href"))}catch(x){}});
try{mark(sessionStorage.getItem("picked"))}catch(x){}

// Phone home page: keep the header, advert and search in place while jobs scroll.
const head=document.querySelector("header"),stick=$("stick");
new ResizeObserver(()=>document.documentElement.style.setProperty("--head",head.offsetHeight+"px")).observe(head);
// While typing, let them scroll away so the keyboard does not hide the results.
$("q").addEventListener("focus",()=>{if(!matchMedia("(max-width:600px)").matches)return;document.body.classList.add("typing");$("q").scrollIntoView()});
$("q").addEventListener("blur",()=>setTimeout(()=>{if(document.activeElement!==$("q"))document.body.classList.remove("typing")},300));
