for(const box of document.querySelectorAll("#slides,[data-slides]")){const s=box.children;let n=0;
setInterval(()=>{s[n].classList.remove("on");n=(n+1)%s.length;s[n].classList.add("on")},5000)}
