const q=document.getElementById("q"),p=document.getElementById("p"),rows=[...document.querySelectorAll("#list li")];
const today=new Date(Date.now()+72e5).toISOString().slice(0,10);
function filter(){let n=0;for(const li of rows){const ok=li.dataset.c>=today&&li.textContent.toLowerCase().includes(q.value.trim().toLowerCase())&&(!p.value||li.dataset.p===p.value);li.hidden=!ok;if(ok)n++}
document.getElementById("none").hidden=n>0}
q.addEventListener("input",filter);p.addEventListener("change",filter);filter();
