// Shows the notice form one step at a time.
(()=>{const f=document.getElementById("form"),steps=[...f.querySelectorAll(".step")],prev=document.getElementById("prev"),nxt=document.getElementById("nxt");let at=0;
function show(n){at=n;steps.forEach((s,i)=>s.hidden=i!==n);prev.hidden=!n;nxt.hidden=n===steps.length-1}
function next(){for(const x of steps[at].querySelectorAll("input,select,textarea"))if(!x.reportValidity())return;show(at+1)}
nxt.onclick=next;prev.onclick=()=>show(at-1);
f.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"&&at<steps.length-1){e.preventDefault();next()}});
f.addEventListener("reset",()=>show(0))})();
