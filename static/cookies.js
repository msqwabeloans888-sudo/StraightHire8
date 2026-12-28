(()=>{const box=document.getElementById("cookies");
let saved;try{saved=localStorage.getItem("cookies")}catch(e){}
if(!saved)box.hidden=false;
box.onclick=e=>{const choice=e.target.dataset.choice;if(!choice)return;
const v=choice==="yes"?"granted":"denied";
gtag("consent","update",{ad_storage:v,ad_user_data:v,ad_personalization:v,analytics_storage:v});
try{localStorage.setItem("cookies",choice)}catch(e){}box.hidden=true};
const open=document.getElementById("cookie-settings");if(open)open.onclick=e=>{e.preventDefault();box.hidden=false};
document.getElementById("cookie-tab").onclick=()=>{box.hidden=!box.hidden}})();
