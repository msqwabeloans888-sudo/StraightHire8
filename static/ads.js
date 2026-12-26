const slides=document.querySelectorAll("#slides img");let n=0;
if(slides.length)setInterval(()=>{slides[n].classList.remove("on");n=(n+1)%slides.length;slides[n].classList.add("on")},5000);
