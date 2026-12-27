(function(){const key=document.currentScript.dataset.key;let api;
const load=()=>api||=new Promise((ok,no)=>{window.capReady=ok;const s=document.createElement("script");
s.src="https://www.google.com/recaptcha/api.js?onload=capReady&render=explicit";s.onerror=()=>{api=null;s.remove();no()};document.head.append(s)});
window.human=async after=>{if(!key||window.passed)return;let box=document.getElementById("cap");
if(!box){box=document.createElement("div");box.id="cap";after.after(box)}
try{await load()}catch(e){box.textContent="The security check did not load. Check your connection and try again.";throw e}
box.replaceChildren();const slot=box.appendChild(document.createElement("div"));
await new Promise(ok=>grecaptcha.render(slot,{sitekey:key,size:innerWidth<360?"compact":"normal",callback:ok}));window.passed=true;box.remove()};
const b=document.getElementById("gate");if(b)b.onclick=async()=>{b.disabled=true;
try{await human(b)}catch(e){b.disabled=false;return}
const w=document.getElementById("ways");w.innerHTML=new TextDecoder().decode(Uint8Array.from(atob(w.dataset.h),c=>c.charCodeAt(0)));
b.remove();w.hidden=false;window.fixGmail?.();const a=w.querySelector("a.btn");a.target?window.open(a.href,"_blank","noopener"):location.href=a.href}})();
