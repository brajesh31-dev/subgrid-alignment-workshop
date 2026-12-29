import {defaults,presets,deviation,parentTracks} from "./model.mjs";
const $=id=>document.getElementById(id),loom=$("loom");
let applied={...defaults},history=[];
function read(){
  return {ratio:Number($("ratio").value),gap:Number($("gap").value),mode:$("mode").value};
}
function draft(){
  $("draft-status").textContent=JSON.stringify(read())===JSON.stringify(applied)?
    "Applied settings":"Draft not applied";
}
function set(s){
  for(const k of ["ratio","gap","mode"])$(k).value=s[k];draft();
}
function measure(){
  const origin=loom.getBoundingClientRect(),rects=selector=>
    [...loom.querySelectorAll(selector)].map(e=>{
      const r=e.getBoundingClientRect();return {left:r.left-origin.left,width:r.width};
    });
  const guides=rects(".guide"),full=rects("#full .cell"),partial=rects("#partial .cell");
  const p=parentTracks(origin.width,applied.ratio,applied.gap);
  $("parent-widths").textContent=guides.map(r=>r.width.toFixed(1)).join(" / ")+" px";
  $("full-widths").textContent=full.map(r=>r.width.toFixed(1)).join(" / ")+" px";
  $("partial-widths").textContent=partial.map(r=>r.width.toFixed(1)).join(" / ")+" px";
  $("full-error").textContent=deviation(guides,full,0).toFixed(1)+" px";
  $("partial-error").textContent=deviation(guides,partial,1).toFixed(1)+" px";
  $("ideal").textContent=p.map(r=>r.width.toFixed(1)).join(" / ")+" px";
  const actual=getComputedStyle($("full")).gridTemplateColumns;
  $("native-mode").textContent=actual.startsWith("subgrid")?"Native subgrid":
    applied.mode==="subgrid"?"Independent fallback":"Independent nested grids";
}
function render(){
  loom.style.setProperty("--middle",applied.ratio+"fr");
  loom.style.setProperty("--weave-gap",applied.gap+"px");
  loom.classList.toggle("shared",applied.mode==="subgrid");
  $("applied").textContent="1:"+applied.ratio+":1 / "+applied.gap+"px / "+applied.mode;
  $("undo").disabled=history.length===0;set(applied);measure();
}
for(const k of ["ratio","gap","mode"])$(k).addEventListener("input",draft);
$("apply").addEventListener("click",()=>{
  const s=read();if(JSON.stringify(s)!==JSON.stringify(applied)){
    history.push({...applied});applied=s;
  }
  render();
});
$("undo").addEventListener("click",()=>{if(history.length)applied=history.pop();render()});
$("reset").addEventListener("click",()=>{history=[];applied={...defaults};render()});
const chosen=new URL(location.href).searchParams.get("study");
if(Object.hasOwn(presets,chosen))applied={...presets[chosen]};
render();const observer=new ResizeObserver(measure);observer.observe(loom);
