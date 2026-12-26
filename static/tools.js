const tool=document.body.querySelector("[data-tool]").dataset.tool,input=document.getElementById("file"),go=document.getElementById("go"),msg=document.getElementById("msg");
const say=t=>msg.textContent=t,base=n=>n.replace(/\.[^.]+$/,"");
function save(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.textContent="Download "+name;a.className="btn";
document.getElementById("out").replaceChildren(a);a.click();say("Done. If nothing downloaded, tap the button below.")}
const run={
async jpg(files){const pdf=await PDFLib.PDFDocument.create();
for(const f of files){const img=await createImageBitmap(f),c=document.createElement("canvas"),s=Math.min(1,2000/Math.max(img.width,img.height));
c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
const pic=await pdf.embedJpg(c.toDataURL("image/jpeg",.85));
const [W,H]=c.width>c.height?[842,595]:[595,842],k=Math.min((W-40)/c.width,(H-40)/c.height),w=c.width*k,h=c.height*k;
pdf.addPage([W,H]).drawImage(pic,{x:(W-w)/2,y:(H-h)/2,width:w,height:h})}
save(new Blob([await pdf.save()],{type:"application/pdf"}),base(files[0].name)+".pdf")},
async pdf([f]){pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const doc=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise,x=t=>t.replace(/[\x00-\x08\x0b-\x1f]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;");
let body="",found=false;
for(let n=1;n<=doc.numPages;n++){const items=(await (await doc.getPage(n)).getTextContent()).items,lines=[];let line="",y=null;
for(const i of items){if(y!==null&&Math.abs(i.transform[5]-y)>2&&line){lines.push(line);line=""}if(i.str){line+=i.str;y=i.transform[5]}}
if(line)lines.push(line);if(lines.join("").trim())found=true;
if(n>1)body+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
body+=lines.map(l=>`<w:p><w:r><w:t xml:space="preserve">${x(l)}</w:t></w:r></w:p>`).join("")}
if(!found)return say("No text found. This PDF is probably a scan or photo, which this tool cannot read.");
const z=new JSZip(),h='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
z.file("[Content_Types].xml",h+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
z.file("_rels/.rels",h+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
z.file("word/document.xml",h+`<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}</w:body></w:document>`);
save(await z.generateAsync({type:"blob",mimeType:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"}),base(f.name)+".docx")},
async docx([f]){const r=await mammoth.convertToHtml({arrayBuffer:await f.arrayBuffer()});
const d=new DOMParser().parseFromString(r.value,"text/html");d.querySelectorAll("a[href]").forEach(a=>{if(!/^(https?:|mailto:)/i.test(a.getAttribute("href")))a.removeAttribute("href")});
document.getElementById("doc").replaceChildren(...d.body.childNodes);
const b=document.createElement("button");b.className="btn";b.textContent="Save as PDF";b.onclick=()=>{document.title=base(f.name);window.print()};
document.getElementById("out").replaceChildren(b);say("Check the preview, tap Save as PDF, then choose Save as PDF as the printer.")}
};
const $=id=>document.getElementById(id);let picked=[];
function choose(list){const ok=[...list].filter(f=>input.accept.split(",").some(x=>f.name.toLowerCase().endsWith(x)));
if(!ok.length)return say("Please choose a "+input.accept.replaceAll(",",", ")+" file.");
picked=input.multiple?ok:ok.slice(0,1);$("name").textContent=picked.map(f=>f.name).join(", ");go.hidden=false;say("");$("out").replaceChildren();$("doc")?.replaceChildren()}
$("pick").onclick=$("local").onclick=()=>{$("more").open=false;input.value="";input.click()};
input.onchange=()=>{if(input.files.length)choose(input.files)};
$("url").onclick=async()=>{$("more").open=false;const u=prompt("Paste the link to your file");if(!u)return;say("Fetching...");
try{const r=await fetch(u);if(!r.ok)throw 0;choose([new File([await r.blob()],decodeURIComponent(new URL(u).pathname.split("/").pop()))])}
catch(e){say("Could not get that file. Many sites block this, so download it to your device first.")}};
const drop=$("drop");
for(const t of ["dragover","drop"])addEventListener(t,e=>e.preventDefault());
drop.ondragover=()=>drop.classList.add("over");drop.ondragleave=()=>drop.classList.remove("over");
drop.ondrop=e=>{drop.classList.remove("over");choose(e.dataTransfer.files)};
go.onclick=async()=>{
document.getElementById("out").replaceChildren();document.getElementById("doc")?.replaceChildren();go.disabled=true;say("");
try{await window.human?.(go)}catch(e){go.disabled=false;return}
say("Working...");
try{await run[tool](picked)}catch(e){console.error(e);say("Could not convert this file. Check that it is the right type and not password protected.")}
go.disabled=false};
