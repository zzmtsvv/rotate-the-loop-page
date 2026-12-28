// The two paths encode a graph, not hidden activations from a checkpoint.
;(()=>{
const ink='#141d30',teal='#006f5b',orange='#bd5129',paper='#f5f3eb',purple='#303874'
function generate(n,seed,yes){
 let state=seed>>>0
 const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const tags=Array.from({length:n},()=>random()<.5?0:1)
 tags[0]=0
 tags[n-1]=yes?0:1
 // Independent layout jitter, never a feature of the benchmark.
 const offsets=tags.map((_,i)=>(random()-.5)*.32+(i%2?.64:-.64))
 return build(tags,offsets)
}
function build(tags,offsets){
 const paths=[[],[]],n=tags.length
 tags.forEach((tag,i)=>paths[tag].push(i))
 const edges=paths.flatMap(path=>path.slice(1).map((b,i)=>[path[i],b])).sort((a,b)=>a[0]-b[0])
 const at=[0],hops=[0],arrived=Array(n).fill(Infinity)
 arrived[0]=0
 edges.forEach(([a,b],k)=>{
  const move=at[k]===a
  at.push(move?b:at[k])
  hops.push(hops[k]+Number(move))
  if(move)arrived[b]=k+1
 })
 return {tags,offsets,paths,n,edges,at,hops,arrived,yes:at.at(-1)===n-1}
}
function layout(data,compact){
 const cols=compact?25:50,w=compact?400:660,pad=compact?39:54
 const pitch=compact?47:66,amp=compact?10.2:14,r=compact?3.65:3.85
 const rows=data.n/cols,h=rows*pitch+60
 const pts=data.tags.map((b,i)=>{
  const row=Math.floor(i/cols),dir=row%2?-1:1,k=i%cols
  const x=pad+(dir===1?k:cols-1-k)*(w-2*pad)/(cols-1)
  const center=30+(row+.5)*pitch
  const bend=Math.sin(Math.PI*k/(cols-1))*Math.sin(k/cols*7.5+row*.94)
  const y0=center+amp*(1.38*data.offsets[i]+.26*bend)
  const y1=center+amp*((b===0?-1:1)*dir+.32*bend)
  return {x,y0,y1,row,dir,center}
 })
 return {pts,cols,w,h,pad,pitch,amp,r}
}
function drawing(data,box,k,fraction,split){
 const {pts,w,h,pad,r,amp}=box,{n,tags,at,edges,arrived}=data
 const pos=pts.map(o=>({...o,y:o.y0+(o.y1-o.y0)*split}))
 const fmt=n=>Number(n.toFixed(2))
 const pt=(x,y)=>fmt(x)+' '+fmt(y)
 const dot=(x,y,r,c,edge=paper,sw=1)=>'<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+sw+'"/>'
 const text=(x,y,value,c,a='start')=>'<text x="'+fmt(x)+'" y="'+fmt(y)+'" text-anchor="'+a+'" fill="'+c+'" font-family="IBM Plex Sans,sans-serif" font-weight="bold" font-size="16">'+value+'</text>'
 const full=split>.5
 let links=['','',''],markers='',nodes='',runner=''
 const color=b=>b===0?teal:orange
 const passed=at[k],travel=edges[k]&&edges[k][0]===passed&&fraction>0&&fraction<1
 edges.forEach(([a,b],i)=>{
  const x=pos[a],y=pos[b],turn=x.row!==y.row
  let x1,x2,y1=x.y,y2=y.y
  if(turn){
   const outside=x.dir===1?w-pad:pad
   const radius=pad*(tags[a]===(x.dir===1?0:1)?.98:.43)
   x1=x2=outside+radius*x.dir
  }else{
   const dx=(y.x-x.x)*.45
   x1=x.x+dx;x2=y.x-dx
   if(Math.abs(y.x-x.x)>16){
    const lift=(x.y<x.center?-1:1)*Math.min(amp,Math.abs(y.x-x.x)*.27)*(1-split)
    y1+=lift;y2+=lift
   }
  }
  const d='M'+pt(x.x,x.y)+'C'+pt(x1,y1)+' '+pt(x2,y2)+' '+pt(y.x,y.y)
  const took=arrived[b]<=k,reading=travel&&i===k
  const c=took||reading?teal:full?color(tags[a]):'#8c96a5'
  const width=took||reading?3.2:full?2.3:1.7
  const group=took||reading?2:tags[a]===0?1:0
  links[group]+='<path d="'+d+'" stroke="'+paper+'" stroke-width="'+(width+2.2)+'"/><path d="'+d+'" stroke="'+c+'" stroke-width="'+width+'" opacity="'+(took||reading?1:full?.8:.72)+'"/>'
  if(reading){
   const t=fraction,u=1-t,interp=(a,b,c,d)=>u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d
   runner=dot(interp(x.x,x1,x2,y.x),interp(x.y,y1,y2,y.y),6,teal,'white',2)
  }
 })
 pos.forEach(({x,y,dir,row,center},i)=>{
  const done=arrived[i]<=k
  const c=done?teal:full?color(tags[i]):'#69778e'
  nodes+=dot(x,y,r,done||full?c:paper,c,done||full?.75:1.55)
  if(i===0||i===n-1){
   const first=i===0,top=first?25:h-23
   markers+='<path d="M'+pt(x,top)+' L'+pt(x,y)+'" stroke="'+(first?teal:purple)+'" stroke-width="1.4" stroke-dasharray="2 3"/>'
   markers+=dot(x,y,7.2,paper,first?teal:purple,2)+dot(x,y,4.4,first?teal:full||k===edges.length?color(tags[i]):purple,'none',0)
   markers+=text(x-6,first?18:h-5,first?'Start · 0':'Target · '+(n-1),first?teal:purple)
  }
  if(i%box.cols===0&&(!full||!row)){
   const lx=dir===1?pad-12:w-pad+12
   markers+='<path d="M-4 -3.5L3 0L-4 3.5" transform="translate('+pt(lx,center)+') scale('+dir+' 1)" fill="none" stroke="#59667a" stroke-width="1.7"/>'
  }
 })
 if(!travel&&k>0&&k<edges.length){
  const q=pos[passed]
  runner=dot(q.x,q.y,8,paper,ink,1.75)+dot(q.x,q.y,5,teal)
 }
 return '<g fill="none" stroke-linecap="round">'+links.join('')+'</g>'+nodes+markers+runner
}
const host=document.getElementById('path-lab')
if(!host)return
const get=id=>document.getElementById(id),svg=get('wide-graph'),slider=get('edge-n'),go=get('trace'),split=get('split-paths')
const narrow=matchMedia('(max-width:540px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
let seed=703,n=300,graph=generate(n,seed,true),box=layout(graph,narrow.matches)
let k=0,fraction=0,reveal=0,separated=false,running=false,token=0,morph=0
const sizes=Array.from(host.querySelectorAll('[data-size]'))
function describe(){
 const all=graph.edges.length,goal=n-1,now=graph.at[k]
 slider.value=k
 slider.style.setProperty('--progress',(100*k/all)+'%')
 get('edge-total').textContent=k+' / '+all
 slider.setAttribute('aria-valuetext',k+' of '+all+' edges read. At node '+now+'.')
 go.textContent=running?'Pause':k===all?'Replay':k?'Resume':'Trace path'
 split.textContent=separated?'Mix paths':'Separate paths'
 split.setAttribute('aria-pressed',String(separated))
 host.classList.toggle('unfolded',separated)
 get('path-a').textContent=separated?'Path A · '+graph.paths[0].length+' nodes':'Current node · '+now
 get('path-b').textContent=separated?'Path B · '+graph.paths[1].length+' nodes':graph.hops[k]+' '+(graph.hops[k]===1?'hop':'hops')
 const result=get('verdict')
 let msg
 if(k===all||separated){
  msg=graph.yes?'Yes. Both endpoints lie on path A.':'No. Path A stops at '+graph.paths[0].at(-1)+'. Node '+goal+' is on path B.'
  if(k===all&&!separated)msg=graph.yes?'Yes. You reached '+goal+' in '+graph.hops[k]+' hops.':'No. The path from 0 ends at '+now+'.'
 }else if(!k)msg='Trace from 0 or separate the paths to check your answer.'
 else{
  const [a,b]=graph.edges[k-1]
  msg=(graph.at[k-1]===a?'Take ':'Skip ')+a+' → '+b+'. '+(graph.at[k-1]===a?'Moved to ':'Still at ')+now+'.'
 }
 result.textContent=msg
 result.setAttribute('aria-live',running?'off':'polite')
 svg.setAttribute('aria-label',n+' nodes in two paths. '+msg)
}
function draw(){
 svg.innerHTML=drawing(graph,box,k,fraction,reveal)
}
function pause(){
 running=false;cancelAnimationFrame(token);fraction=0
}
function setup(){
 pause();cancelAnimationFrame(morph);reveal=+separated
 box=layout(graph,narrow.matches)
 svg.setAttribute('viewBox','0 0 '+box.w+' '+box.h)
 get('path-query').textContent='Can 0 reach '+(n-1)+'?'
 get('range-label').textContent=n===100?'Training range · 1–100 nodes':n===200?'Longer test · 101–200 nodes':'Longer test · 201–300 nodes'
 sizes.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.size===n)))
 slider.max=graph.edges.length
 describe();draw()
}
function reset(yes){
 k=0;graph=generate(n,seed,yes);setup()
}
sizes.forEach(b=>b.onclick=()=>{if(n!==+b.dataset.size){n=+b.dataset.size;reset(graph.yes)}})
get('shuffle-graph').onclick=()=>{
 seed=(Math.random()*4294967296)>>>0;separated=false;reset(Math.random()<.5)
}
get('change-last').onclick=()=>{
 const tags=graph.tags.slice();tags[n-1]^=1
 graph=build(tags,graph.offsets)
 if(k!==graph.edges.length){separated=true;k=0}
 setup()
}
slider.oninput=()=>{pause();k=+slider.value;describe();draw()}
go.onclick=()=>{
 if(running){pause();describe();draw();return}
 if(k===graph.edges.length)k=0
 running=true
 const start=k,time=performance.now(),total=graph.edges.length
 describe();draw()
 let prev=0
 function step(t){
  if(!running)return
  if(t-prev<31){token=requestAnimationFrame(step);return}
  prev=t
  const p=Math.min(total,start+Math.max(0,t-time)/(n===100?106:n===200?68:48))
  const old=k;k=Math.floor(p)
  fraction=reduce.matches?0:p-k
  if(k>=total)pause()
  if(old!==k)describe()
  if(!reduce.matches||old!==k)draw()
  if(running)token=requestAnimationFrame(step)
 }
 token=requestAnimationFrame(step)
}
split.onclick=()=>{
 cancelAnimationFrame(morph)
 separated=!separated
 const start=performance.now(),from=reveal,to=+separated
 describe()
 function animate(t){
  const f=reduce.matches?1:Math.min(1,Math.max(0,(t-start)/620))
  reveal=from+(to-from)*f*f*(3-2*f);draw()
  if(f<1)morph=requestAnimationFrame(animate)
 }
 animate(start)
}
narrow.addEventListener('change',setup)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){pause();describe();draw()}})
setup()
})()
