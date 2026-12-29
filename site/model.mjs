export const defaults={ratio:2,gap:16,mode:"subgrid"};
export const presets={
  warp:{...defaults},
  even:{ratio:1,gap:8,mode:"subgrid"},
  offset:{ratio:3,gap:24,mode:"independent"},
  weave:{ratio:3,gap:8,mode:"subgrid"}
};
export function parentTracks(width,ratio,gap){
  if(!Number.isFinite(width)||![1,2,3].includes(ratio)||![8,16,24].includes(gap)||
    width<=2*gap)throw new RangeError("Invalid bounded tracks");
  const unit=(width-2*gap)/(ratio+2);
  return [{left:0,width:unit},{left:unit+gap,width:unit*ratio},
    {left:unit*(ratio+1)+2*gap,width:unit}];
}
export function nestedTracks(parent,gap,start,count,mode){
  const span=parent.slice(start,start+count);
  if(span.length!==count||count<1||!["subgrid","independent"].includes(mode))
    throw new RangeError("Invalid nested span");
  if(mode==="subgrid")return span.map(r=>({...r}));
  const width=(span.at(-1).left+span.at(-1).width-span[0].left-gap*(count-1))/count;
  return span.map((_,i)=>({left:span[0].left+i*(width+gap),width}));
}
export function deviation(parent,actual,start){
  if(actual.length+start>parent.length)throw new RangeError("Invalid measured span");
  return Math.max(0,...actual.flatMap((r,i)=>{
    const p=parent[start+i];
    return [Math.abs(r.left-p.left),Math.abs(r.width-p.width)];
  }));
}
