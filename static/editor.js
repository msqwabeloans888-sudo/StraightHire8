const $=id=>document.getElementById(id),AI=["/ai/transformers.min.js","https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js","https://unpkg.com/@huggingface/transformers@3.8.1/dist/transformers.min.js"];
const view=$("view"),say=t=>$("msg").textContent=t;
// Progress shows on top of the faded picture while the AI is working.
const work=t=>{$("busy").textContent=t;$("stage").className=t?"busy":""};
let src,cut,base,logo,pos={x:.82,y:.85},name="photo",jpg=true,brush="",last;
const models={};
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
const point=e=>{const r=view.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}};
function dab(c,from,x,y,rad){const g=c.getContext("2d");g.save();g.beginPath();g.arc(x,y,rad,0,7);
if(brush==="erase"){g.globalCompositeOperation="destination-out";g.fill()}else{g.clip();g.drawImage(from,0,0)}g.restore()}
function paint(e){const p=point(e),x=p.x*view.width,y=p.y*view.height,a=last||{x,y},rad=view.width*$("brush").value/200;
const n=Math.ceil(Math.hypot(x-a.x,y-a.y)/(rad/3))||1;
for(let i=1;i<=n;i++){const px=a.x+(x-a.x)*i/n,py=a.y+(y-a.y)*i/n;dab(cut,src,px,py,rad);dab(base,src,px,py,rad)}last={x,y};draw()}
function move(e){if(!e.buttons)return;if(brush)return paint(e);if(!logo)return;pos=point(e);draw()}
function setBrush(mode){brush=brush===mode?"":mode;for(const m of ["erase","restore"])$(m).setAttribute("aria-pressed",brush===m)}
for(const m of ["erase","restore"])$(m).onclick=()=>{setBrush(m);if(brush){if(!cut){cut=make(src.width,src.height);cut.getContext("2d").drawImage(src,0,0)}say("Paint on the photo. Press the button again to stop.")}else say("")};
view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);last=null;move(e)};view.onpointermove=move;
view.onpointerup=view.onpointercancel=()=>{if(brush&&last)adjust();last=null};
function turn(c){const n=make(c.height,c.width),x=n.getContext("2d");x.translate(n.width,0);x.rotate(Math.PI/2);x.drawImage(c,0,0);return n}
$("rotate").onclick=()=>{src=turn(src);if(cut)cut=turn(cut);adjust()};
// Best model where the phone's graphics chip can run it, otherwise a smaller one.
function model(lib,best){const k=best?"best":"small";return models[k]||=lib.pipeline("background-removal",
best?"studioludens/birefnet-lite-512":"Orangebot/ormbg-ONNX",
{...(best?{device:"webgpu",dtype:"fp16",revision:"4a3c40c36c94093cc1e724d9ea428b8fa4b57dc7"}:{device:"wasm",dtype:"uint8"}),
progress_callback:p=>{if(p.status==="progress"&&p.file.endsWith(".onnx"))work(`Downloading the AI (first time only): ${Math.round(p.progress)}%`)}}).catch(e=>{delete models[k];throw e})}
async function cutout(lib,best,image){const run=await model(lib,best);work("Removing the background. The screen may pause for a moment...");await new Promise(r=>setTimeout(r,60));
return [].concat(await run(image))[0].toCanvas()}
$("bg").onclick=async()=>{$("bg").disabled=true;say("");work("Starting the AI...");
try{let lib,failed;for(const url of AI){try{lib=await import(url);lib.env.backends.onnx.wasm.wasmPaths=new URL(".",new URL(url,location.href)).href;break}catch(e){failed=e}}
if(!lib)throw failed;
const from=src,k=Math.min(1,2048/Math.max(from.width,from.height)),small=make(Math.round(from.width*k),Math.round(from.height*k));
small.getContext("2d").drawImage(from,0,0,small.width,small.height);const image=small.toDataURL("image/png");
let gpu=false;try{gpu=!!(await navigator.gpu?.requestAdapter())?.features.has("shader-f16")}catch(e){}
let result;try{result=await cutout(lib,gpu,image)}catch(e){if(!gpu)throw e;console.error(e);result=await cutout(lib,false,image)}
if(from!==src)return;
// Clear faint haze and make nearly solid areas fully solid.
const m=make(small.width,small.height),mx=m.getContext("2d");mx.drawImage(result,0,0,m.width,m.height);
const img=mx.getImageData(0,0,m.width,m.height),d=img.data;for(let i=3;i<d.length;i+=4)d[i]=(d[i]-20)*255/215;mx.putImageData(img,0,0);
const out=make(from.width,from.height),x=out.getContext("2d");x.drawImage(from,0,0);x.globalCompositeOperation="destination-in";x.drawImage(m,0,0,out.width,out.height);
cut=out;adjust();say("Background removed. Use Erase or Restore to tidy the edges.")}
catch(e){console.error(e);say("Background removal did not work: "+String(e.message||e).slice(0,120))}
finally{work("");$("bg").disabled=false}};
$("reset").onclick=()=>{setBrush("");cut=logo=null;$("auto").checked=false;$("white").checked=false;for(const id of ["bright","contrast"])$(id).value=0;$("sat").value=100;adjust();say("")};
$("new").onclick=()=>{$("reset").click();$("file").value="";$("edit").hidden=true;$("drop").hidden=false};
$("save").onclick=()=>{const png=!jpg||(cut&&!$("white").checked),type=png?"image/png":"image/jpeg";
view.toBlob(async b=>{if(!b)return say("This picture is too big to save on this device.");const file=new File([b],name+"-edited."+(png?"png":"jpg"),{type});
if((/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1))&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==="AbortError")return}}
const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=file.name;a.click();say("Saved to your downloads.")},type,.95)};
