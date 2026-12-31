// Sends the contact form to the Google Apps Script set in build.py (CONTACT_FORM_URL).
(function(){
const f=document.getElementById("cform"),b=f.querySelector("button"),m=document.getElementById("cmsg");
// Thank-you window with confetti (same confetti as the MarketFly button).
const style=document.createElement("style");
style.textContent="#thanks{width:min(320px,86vw);overflow:visible;border:0;border-top:8px solid #ffc94a;border-radius:18px;padding:24px 20px;background:#fff;color:#14211b;text-align:center;box-shadow:0 20px 50px #0006}#thanks::backdrop{background:#08402dcc}#thanks .tick{width:58px;height:58px;margin:0 auto 10px;border-radius:50%;background:#0b5d41;color:#fff;font-size:2rem;line-height:58px}#thanks h2{margin:0 0 6px;font-size:1.6rem;color:#08402d}#thanks p{margin:0 0 18px;font-size:1.05rem}#thanks .confetti{top:54px;animation-duration:1.4s}";
document.head.append(style);
const d=document.createElement("dialog");d.id="thanks";d.setAttribute("aria-labelledby","ttitle");
d.innerHTML='<div class="tick" aria-hidden="true">&#10003;</div><h2 id="ttitle">Thank you!</h2><p>Your message has been sent. Please check your email (and spam folder) for our confirmation.</p><button type="button" class="btn">OK</button>';
document.body.append(d);
d.querySelector("button").onclick=()=>d.close();
function thanks(){
d.showModal();
if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
for(let i=0;i<60;i++){const c=document.createElement("i");c.className="confetti";
const a=Math.random()*6.283,r=70+Math.random()*130;c.style.cssText=`--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px;background:${["#ffc94a","#0b5d41","#35c27a","#fff"][i%4]}`;
d.append(c);setTimeout(()=>c.remove(),1500)}}
f.addEventListener("submit",async e=>{
e.preventDefault();
b.disabled=true;b.textContent="Sending...";m.textContent="";
const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),30000);
try{
const r=await fetch(f.action,{method:"POST",body:new URLSearchParams(new FormData(f)),signal:stop.signal});
const res=await r.json();
if(!res.ok)throw new Error(res.error||"");
f.reset();
thanks();
}catch(x){
m.textContent=x.name==="Error"&&x.message?x.message:"We could not confirm that your message was sent. Please try again, or email us using the address above.";
}
clearTimeout(timer);b.disabled=false;b.textContent="Send";
});
})();
