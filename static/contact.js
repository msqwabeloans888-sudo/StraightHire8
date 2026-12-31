// Sends the contact form to the Google Apps Script set in build.py (CONTACT_FORM_URL).
(function(){
const f=document.getElementById("cform"),b=f.querySelector("button"),m=document.getElementById("cmsg");
f.addEventListener("submit",async e=>{
e.preventDefault();
b.disabled=true;b.textContent="Sending...";m.textContent="";
const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),30000);
try{
const r=await fetch(f.action,{method:"POST",body:new URLSearchParams(new FormData(f)),signal:stop.signal});
const d=await r.json();
if(!d.ok)throw new Error(d.error||"");
f.reset();
m.textContent="Thank you. Your message has been sent. Check your email (and spam folder) for our confirmation.";
}catch(x){
m.textContent=x.name==="Error"&&x.message?x.message:"We could not confirm that your message was sent. Please try again, or email us using the address above.";
}
clearTimeout(timer);b.disabled=false;b.textContent="Send";
});
})();
