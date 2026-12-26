(function(){const b=document.getElementById("rate"),d=document.getElementById("review"),g=document.getElementById("greview");
b.onclick=()=>{b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");
if(!matchMedia("(prefers-reduced-motion:reduce)").matches)for(let i=0;i<22;i++){const c=document.createElement("i");c.className="confetti";
const a=Math.random()*6.283,r=30+Math.random()*45;c.style.cssText=`--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;background:${["#ffc234","#e02b35","#ff8c8c","#fff","#35c27a"][i%5]}`;
b.append(c);setTimeout(()=>c.remove(),900)}
setTimeout(()=>{if(!d.open)d.showModal()},750)};
d.querySelector(".x").onclick=()=>d.close();
g.onclick=e=>{e.preventDefault();window.open(g.href,"greview","noopener,width=520,height=680");d.close()}})();
