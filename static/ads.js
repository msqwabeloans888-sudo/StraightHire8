// New Year greeting: added after the wedding advert, and stays for 2 turns. To remove it, delete this block.
(function(){
const make=src=>{const i=document.createElement("img");i.src=src;i.alt="Happy New Year from Councillor Unathi Kuwane, Ward 63";return i};
const side=document.getElementById("slides");
if(side){const i=make("/ad-newyear.jpg");i.dataset.stay=2;side.append(i);
side.addEventListener("click",e=>{if(i.classList.contains("on"))e.preventDefault()})} // the greeting does not open the wedding website
const wed=document.querySelector('#banner img[src="/bn-wedding.jpg"]');
if(wed){const b=document.createElement("div");b.className="bn";b.dataset.stay=2;b.append(make("/bn-newyear.jpg"));wed.parentNode.after(b)}
})();

// Slideshows: one turn is 5 seconds.
for(const box of document.querySelectorAll("#slides,[data-slides]")){const s=box.children;let n=0;
const next=()=>setTimeout(()=>{s[n].classList.remove("on");n=(n+1)%s.length;s[n].classList.add("on");next()},5000*(s[n].dataset.stay||1));next()}
