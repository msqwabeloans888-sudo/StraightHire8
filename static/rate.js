(function(){const b=document.getElementById("rate"),d=document.getElementById("review"),f=d.querySelector("form"),msg=document.getElementById("rmsg"),send=f.querySelector("[type=submit]");
b.onclick=()=>{b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");
if(!matchMedia("(prefers-reduced-motion:reduce)").matches)for(let i=0;i<22;i++){const c=document.createElement("i");c.className="confetti";
const a=Math.random()*6.283,r=30+Math.random()*45;c.style.cssText=`--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;background:${["#ffc234","#e02b35","#ff8c8c","#fff","#35c27a"][i%5]}`;
b.append(c);setTimeout(()=>c.remove(),900)}
setTimeout(()=>{if(!d.open){msg.textContent="";f.hidden=false;d.showModal();google()}},750)};
const g=document.getElementById("greview"),google=()=>window.open(g.href,"greview","noopener,width=520,height=680");
g.onclick=e=>{e.preventDefault();google()};
d.querySelector(".x").onclick=()=>d.close();
f.onsubmit=async e=>{e.preventDefault();send.disabled=true;msg.textContent="Sending...";
try{const r=await fetch("https://formsubmit.co/ajax/"+f.dataset.to,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},
body:JSON.stringify({...Object.fromEntries(new FormData(f)),_subject:"New Funi Spani review",page:location.pathname})});
const j=await r.json();if(!r.ok||String(j.success)!=="true")throw 0;
f.reset();f.hidden=true;msg.textContent="Thank you for your review!";setTimeout(()=>d.close(),1800)}
catch(x){msg.textContent="Your review did not send. Please try again, or email "+f.dataset.to+"."}
send.disabled=false}})();
