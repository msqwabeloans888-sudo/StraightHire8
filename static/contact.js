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
// Strict checks. The Google script checks the same things again.
const el=f.elements;
for(const n of ["name","email","phone","topic","message"])el[n].required=true;
el.phone.parentNode.firstChild.textContent="Phone";el.phone.placeholder="082 123 4567";
const first=new Option("Choose one","",true,true);first.disabled=true;first.defaultSelected=true;el.topic.prepend(first);
const rules={
name:v=>/^(?=(?:.*\p{L}){2})[\p{L}\p{M}' .-]+$/u.test(v)?"":"Please enter your name, using letters only.",
email:v=>/^[a-z0-9_%+-]+(\.[a-z0-9_%+-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(v)?"":"Please enter a full email address, for example name@gmail.com.",
phone:v=>/^(\+27|0)[1-8]\d{8}$/.test(v.replace(/[ ()-]/g,""))?"":"Please enter a 10-digit phone number, for example 082 123 4567.",
message:v=>v.length>=10?"":"Please write at least 10 characters."};
for(const n in rules)el[n].addEventListener("input",()=>el[n].setCustomValidity(""));

f.addEventListener("submit",async e=>{
e.preventDefault();
for(const n in rules){el[n].value=el[n].value.trim();el[n].setCustomValidity(rules[n](el[n].value))}
if(!f.reportValidity())return;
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
