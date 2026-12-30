// Swaps the "Rate us" button for the MarketFly logo button, with confetti.
(function(){const old=document.getElementById("rate");if(!old)return;
const b=document.createElement("a");b.id="rate";b.style.width="fit-content";b.href="/marketfly/";b.innerHTML='<img src="/marketfly-logo.png" alt="MarketFly" width="720" height="203">';old.replaceWith(b);
b.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
e.preventDefault();b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");
for(let i=0;i<22;i++){const c=document.createElement("i");c.className="confetti";
const a=Math.random()*6.283,r=30+Math.random()*45;c.style.cssText=`--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;background:${["#ffc94a","#0b5d41","#35c27a","#fff"][i%4]}`;
b.append(c);setTimeout(()=>c.remove(),900)}
setTimeout(()=>{location.href=b.href},750)}})();
// Floating WhatsApp button on the Funi Spani pages.
(function(){const s=document.createElement("style");
s.textContent="#wa{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:20;width:60px;height:60px;border-radius:50%;background:#1d7cf2;display:grid;place-items:center;box-shadow:0 8px 18px #0006;animation:wafloat 2.4s ease-in-out infinite}@keyframes wafloat{50%{transform:translateY(-10px)}}@media (prefers-reduced-motion:reduce){#wa{animation:none}}@media print{#wa{display:none!important}}";
const a=document.createElement("a");a.id="wa";a.href="https://wa.me/27614419809";a.target="_blank";a.rel="noopener";a.setAttribute("aria-label","WhatsApp Funi Spani on 061 441 9809");
a.innerHTML='<img src="/whatsapp.svg" alt="" width="32" height="32">';document.head.append(s);document.body.append(a)})();
