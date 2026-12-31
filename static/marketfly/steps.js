// Shows the notice form one step at a time.
(()=>{const f=document.getElementById("form"),steps=[...f.querySelectorAll(".step")],prev=document.getElementById("prev"),nxt=document.getElementById("nxt");let at=0;
// strict answers: spaces alone do not count, and number boxes take numbers only
const least={title:[3,"Say what it is (at least 3 letters)."],details:[10,"Describe it (at least 10 characters)."],area:[3,"Type your area."],name:[2,"Type your name."]};
function check(x){
  if(x.name==="phone")x.value=x.value.replace(/[^0-9+ ]/g,"");
  if(x.name==="price")x.value=x.value.replace(/[^0-9R ]/g,"");
  let bad="";const r=least[x.name],v=x.value.trim();
  if(r&&(v.length<r[0]||!/\p{L}/u.test(v)))bad=r[1];
  if(x.name==="name"&&!bad&&!/^[\p{L}\p{M} .'’-]+$/u.test(v))bad="Use letters only in your name.";
  if(x.id==="pics"&&x.files.length>3)bad="Choose 3 photos or fewer.";
  x.setCustomValidity(bad)}
const all=()=>f.querySelectorAll("input,textarea").forEach(check);
f.addEventListener("input",e=>check(e.target));f.addEventListener("change",e=>check(e.target));
f.addEventListener("reset",()=>setTimeout(all));all();
function show(n){at=n;steps.forEach((s,i)=>s.hidden=i!==n);prev.hidden=!n;nxt.hidden=n===steps.length-1}
function next(){for(const x of steps[at].querySelectorAll("input,select,textarea"))if(!x.reportValidity())return;show(at+1)}
nxt.onclick=next;prev.onclick=()=>show(at-1);
f.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"&&at<steps.length-1){e.preventDefault();next()}});
f.addEventListener("reset",()=>show(0))})();

// reCAPTCHA on the last step. The ticked answer is sent with the form as "g-recaptcha-response".
(()=>{const f=document.getElementById("form"),box=document.getElementById("cap"),send=document.getElementById("send"),msg=document.getElementById("msg");let id=null,loading=false;
window.mfCaptcha=()=>{id=grecaptcha.render(box,{sitekey:"6LfpzFEuAAAAAPYtj8ZApPZZm2B9j_E3ejXKbZIu",size:innerWidth<380?"compact":"normal"})};
function load(){if(loading)return;loading=true;const s=document.createElement("script");s.src="https://www.google.com/recaptcha/api.js?onload=mfCaptcha&render=explicit";
s.onerror=()=>{loading=false;s.remove();msg.textContent="The security check did not load. Check your connection and tap Back, then Next."};document.head.append(s)}
// load it when the last step appears
const last=box.closest(".step");new MutationObserver(()=>{if(!last.hidden)load()}).observe(last,{attributes:true});
f.addEventListener("submit",e=>{if(id===null||!grecaptcha.getResponse(id)){e.preventDefault();e.stopImmediatePropagation();msg.textContent="Tick \"I'm not a robot\" first."}},true);
// each tick works once, so clear it after every attempt
new MutationObserver(()=>{if(!send.disabled&&id!==null)grecaptcha.reset(id)}).observe(send,{attributes:true,attributeFilter:["disabled"]})})();
