const q=document.getElementById("q"),p=document.getElementById("p"),rows=[...document.querySelectorAll("#list li")];
const today=new Date(Date.now()+72e5).toISOString().slice(0,10),params=new URLSearchParams(location.search);
q.value=params.get("q")||"";p.value=params.get("province")||"";if(p.selectedIndex<0)p.value="";
function filter(){const words=q.value.toLowerCase().split(/\s+/).filter(Boolean);let n=0;
for(const li of rows){const text=(li.textContent+" "+li.dataset.p).toLowerCase();
const ok=li.dataset.c>=today&&words.every(w=>text.includes(w))&&(!p.value||li.dataset.p===p.value);li.hidden=!ok;if(ok)n++}
document.getElementById("none").hidden=n>0;document.getElementById("count").textContent=n+(n===1?" job":" jobs")+" found";
const u=new URLSearchParams();if(q.value.trim())u.set("q",q.value.trim());if(p.value)u.set("province",p.value);
history.replaceState(null,"",u.size?"?"+u:location.pathname)}
q.addEventListener("input",filter);p.addEventListener("change",filter);filter();
