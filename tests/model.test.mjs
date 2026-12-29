import assert from "node:assert/strict";
import test from "node:test";
import {parentTracks,nestedTracks,deviation} from "../site/model.mjs";
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
test("All bounded widths, ratios, gaps and spans against accumulated-width oracle",()=>{
  let cases=0;
  for(let w=280;w<=1280;w+=5)for(const ratio of [1,2,3])for(const gap of [8,16,24]){
    const widths=[1,ratio,1].map(k=>(w-2*gap)*k/(2+ratio));
    const starts=widths.map((_,i)=>widths.slice(0,i).reduce((a,b)=>a+b,0)+i*gap);
    const p=parentTracks(w,ratio,gap);
    p.forEach((v,i)=>{close(v.width,widths[i]);close(v.left,starts[i])});
    for(const [start,count] of [[0,3],[1,2]])for(const mode of ["subgrid","independent"]){
      const n=nestedTracks(p,gap,start,count,mode);
      const total=widths.slice(start,start+count).reduce((a,b)=>a+b,0);
      const oracle=mode==="subgrid"?widths.slice(start,start+count):Array(count).fill(total/count);
      n.forEach((v,i)=>{
        close(v.width,oracle[i]);
        close(v.left,starts[start]+oracle.slice(0,i).reduce((a,b)=>a+b,0)+i*gap);
      });
      if(mode==="subgrid"||ratio===1)close(deviation(p,n,start),0);
      else assert.ok(deviation(p,n,start)>0);
      cases++;
    }
  }
  assert.equal(cases,7236);
});
test("Known full and partial span, invalid width",()=>{
  const p=parentTracks(400,2,16);
  assert.deepEqual(p,[{left:0,width:92},{left:108,width:184},{left:308,width:92}]);
  assert.deepEqual(nestedTracks(p,16,1,2,"independent"),
    [{left:108,width:138},{left:262,width:138}]);
  assert.equal(deviation(p,nestedTracks(p,16,1,2,"independent"),1),46);
  assert.throws(()=>parentTracks(30,3,24),RangeError);
});
