const $=id=>document.getElementById(id),AI="https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1.1675465747/";
const view=$("view"),say=t=>$("msg").textContent=t;
let src,cut,base,logo,pos={x:.82,y:.85},name="photo",jpg=true,seg;
const make=(w,h)=>Object.assign(document.createElement("canvas"),{width:w,height:h});
async function load(file,max){const i=await createImageBitmap(file),s=Math.min(1,Math.sqrt(max/(i.width*i.height))),c=make(Math.round(i.width*s),Math.round(i.height*s));
c.getContext("2d").drawImage(i,0,0,c.width,c.height);return c}
function adjust(){const from=cut||src;base=make(from.width,from.height);const x=base.getContext("2d");x.drawImage(from,0,0);
const b=+$("bright").value,k=(100+ +$("contrast").value)/100,sat=+$("sat").value/100;let lo=0,hi=255;
const img=x.getImageData(0,0,base.width,base.height),d=img.data;
if($("auto").checked){const h=new Array(256).fill(0);let n=0;for(let i=0;i<d.length;i+=16)if(d[i+3]){h[(d[i]*3+d[i+1]*6+d[i+2])/10|0]++;n++}
for(let s=0;lo<255&&(s+=h[lo])<n*.01;)lo++;for(let s=0;hi>0&&(s+=h[hi])<n*.01;)hi--;if(hi-lo<40){lo=0;hi=255}}
const lut=new Uint8ClampedArray(256);for(let v=0;v<256;v++)lut[v]=((v-lo)*255/(hi-lo)-128)*k+128+b;
for(let i=0;i<d.length;i+=4){const r=lut[d[i]],g=lut[d[i+1]],bl=lut[d[i+2]],l=.3*r+.6*g+.1*bl;d[i]=l+(r-l)*sat;d[i+1]=l+(g-l)*sat;d[i+2]=l+(bl-l)*sat}
x.putImageData(img,0,0);draw()}
function draw(){view.width=base.width;view.height=base.height;const x=view.getContext("2d");
if(cut&&$("white").checked){x.fillStyle="#fff";x.fillRect(0,0,view.width,view.height)}
x.drawImage(base,0,0);if(logo){const w=view.width*$("size").value/100,h=w*logo.height/logo.width;x.globalAlpha=$("fade").value/100;
x.drawImage(logo,pos.x*view.width-w/2,pos.y*view.height-h/2,w,h)}}
async function open_(f){if(!f)return;say("Opening...");try{src=await load(f,16e6)}catch(e){return say("Could not open that picture.")}
cut=null;name=f.name.replace(/\.[^.]+$/,"");jpg=f.type==="image/jpeg";$("drop").hidden=true;$("edit").hidden=false;adjust();say("")}
$("pick").onclick=()=>$("file").click();$("file").onchange=e=>open_(e.target.files[0]);
for(const t of ["dragover","drop"])addEventListener(t,e=>{e.preventDefault();if(t==="drop")open_(e.dataTransfer.files[0])});
for(const id of ["auto","bright","contrast","sat"])$(id).onchange=adjust;
for(const id of ["size","fade","white"])$(id).oninput=draw;
$("addlogo").onclick=()=>$("logofile").click();
$("logofile").onchange=async e=>{if(!e.target.files[0])return;try{logo=await load(e.target.files[0],4e6);draw();say("Drag the logo to move it.")}catch(x){say("Could not open that logo.")}};
$("nologo").onclick=()=>{logo=null;draw()};
function move(e){if(!logo||!e.buttons)return;const r=view.getBoundingClientRect();pos={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};draw()}
view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);move(e)};view.onpointermove=move;
function turn(c){const n=make(c.height,c.width),x=n.getContext("2d");x.translate(n.width,0);x.rotate(Math.PI/2);x.drawImage(c,0,0);return n}
$("rotate").onclick=()=>{src=turn(src);if(cut)cut=turn(cut);adjust()};
$("bg").onclick=async()=>{$("bg").disabled=true;say("AI is removing the background. The first time can take a while...");
try{if(!seg){if(!window.SelfieSegmentation)await new Promise((ok,no)=>{const s=document.createElement("script");s.src=AI+"selfie_segmentation.js";s.crossOrigin="anonymous";s.onload=ok;s.onerror=no;document.head.append(s)});
seg=new SelfieSegmentation({locateFile:f=>AI+f});seg.setOptions({modelSelection:0})}
const k=Math.min(1,1024/Math.max(src.width,src.height)),small=make(Math.round(src.width*k),Math.round(src.height*k));small.getContext("2d").drawImage(src,0,0,small.width,small.height);
const out=make(src.width,src.height),x=out.getContext("2d");
seg.onResults(r=>{x.clearRect(0,0,out.width,out.height);x.globalCompositeOperation="source-over";x.drawImage(r.segmentationMask,0,0,out.width,out.height);x.globalCompositeOperation="source-in";x.drawImage(src,0,0)});
await seg.send({image:small});cut=out;adjust();say("Background removed.")}
catch(e){console.error(e);seg=null;say("Background removal did not work on this device or connection.")}
$("bg").disabled=false};
$("reset").onclick=()=>{cut=logo=null;$("auto").checked=false;$("white").checked=false;for(const id of ["bright","contrast"])$(id).value=0;$("sat").value=100;adjust();say("")};
$("new").onclick=()=>{$("reset").click();$("file").value="";$("edit").hidden=true;$("drop").hidden=false};
$("save").onclick=()=>{const png=!jpg||(cut&&!$("white").checked),type=png?"image/png":"image/jpeg";
view.toBlob(async b=>{if(!b)return say("This picture is too big to save on this device.");const file=new File([b],name+"-edited."+(png?"png":"jpg"),{type});
if((/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1))&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==="AbortError")return}}
const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=file.name;a.click();say("Saved to your downloads.")},type,.95)};
