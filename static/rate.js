// Swaps the "Rate us" button for the MarketFly logo button, with confetti.
(function(){const old=document.getElementById("rate");if(!old)return;
const b=document.createElement("a");b.id="rate";b.style.width="fit-content";b.href="/marketfly/";b.innerHTML='<img src="/marketfly-logo.png" alt="MarketFly" width="720" height="203">';old.replaceWith(b);
b.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
e.preventDefault();b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");
for(let i=0;i<22;i++){const c=document.createElement("i");c.className="confetti";
const a=Math.random()*6.283,r=30+Math.random()*45;c.style.cssText=`--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;background:${["#ffc94a","#0b5d41","#35c27a","#fff"][i%4]}`;
b.append(c);setTimeout(()=>c.remove(),900)}
setTimeout(()=>{location.href=b.href},750)}})();
