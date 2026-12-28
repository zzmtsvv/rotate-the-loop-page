// One-pass reachability. The drawings and controls use the same edge stream.
;(()=>{
const host=document.querySelector('#walk')
const teal='#006f5b', navy='#303874', ink='#141d30', coral='#b24526', paper='#f5f3eb'
function scan(other,k){
 const dest=[3,4,other?5:6,5,7,8,10,9,11,12],path=[1],moves=[]
 for(let i=0;i<k;i++){
  const take=path[path.length-1]===i+1
  moves.push(take)
  if(take)path.push(dest[i])
 }
 return {dest,path,moves,node:path[path.length-1]}
}
function explain(other,k){
 const {node,path,dest,moves}=scan(other,k)
 if(k===0)return 'Start at 1. The target is 11.'
 if(k===10)return (node===11?'Yes. ':'No. ')+path.join(' → ')+'.'
 const edge=k+' → '+dest[k-1]
 if(node===11)return 'Yes. '+edge+' reaches the target.'
 if(moves[k-1])return 'Take '+edge+'. You’re now at '+node+'.'
 return 'Skip '+edge+'. You’re still at '+node+'.'
}
function scene(other,k,compact,motion=1){
 const w=compact?430:660, h=compact?222:242,r=compact?16:21, pad=compact?30:42
 const {node,moves,path,dest}=scan(other,k)
 const active=moves[k-1],travels=motion<1&&active
 const xy=i=>[pad+Math.floor((i-1)/2)*(w-pad*2)/5, (i%2?76:h-49)+(compact?0:[0,-16,8,-10,11,-2][Math.floor((i-1)/2)])]
 const point=(a,b,p)=>{
  const [x,y]=xy(a),[u,v]=xy(b)
  const sign=a%2?-1:1
  const bend=y===v||Math.abs(v-y)<50?sign*(compact?9:14):0
  return [x+(u-x)*(p*p*(3-2*p)+1.41*p*(1-p)*(1-2*p)), y+(v-y)*p*p*(3-2*p)+3*p*(1-p)*bend]
 }
 function ring(x,y,rad,fill,stroke='none',sw=1){
  return '<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
 }
 function type(x,y,t,c,s,b=500){
  return '<text text-anchor="middle" x="'+x+'" y="'+y+'" font-family="IBM Plex Sans, sans-serif" font-size="'+s+'" font-weight="'+b+'" fill="'+c+'">'+t+'</text>'
 }
 function link(a){
  const b=dest[a-1],now=a===k&&(k<10||moves[a-1]),passed=moves[a-1],used=a<=k
  const c=passed?teal:now?coral:used?'#b0b6b6':'#868fa1'
  const lw=passed?(compact?3.6:4.7):now?2.7:1.8
  const [x,y]=xy(a),[u,v]=xy(b)
  const pts=Array.from({length:181},(_,i)=>point(a,b,i/180))
  const near=pts.filter(([px,py])=>Math.hypot(px-u,py-v)>r+(b===11?7:3))
  const [tx,ty]=near.at(-1)
  const angle=Math.atan2(ty-near.at(-4)[1],tx-near.at(-4)[0])*180/Math.PI
  const head=compact?8:10
  const shaft=near.filter(([px,py])=>Math.hypot(px-tx,py-ty)>head*.56)
  const d='M'+shaft.filter((_,i)=>i%4===0||i===shaft.length-1).map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join(' L')
  return '<g fill="none" stroke-linecap="round"><path d="'+d+'" stroke="'+paper+'" stroke-width="'+(lw+6)+'"/><path d="'+d+'" stroke="'+c+'" stroke-width="'+lw+'" '+(now&&!passed?'stroke-dasharray="5 5"':'')+'/><path fill="'+c+'" transform="translate('+tx+' '+ty+') rotate('+angle+') scale('+head+')" d="M0 0L-1 -.5L-.8 0L-1 .5Z"/></g>'
 }
 const links=dest.map((_,i)=>i+1).sort((a,b)=>(a===k?4:moves[a-1]?2:0)-(b===k?4:moves[b-1]?2:0))
 let body=links.map(link).join('')
 body+=type(pad,compact?31:24,'Start',ink,compact?16:18)+type(w-pad,compact?31:24,'Target',navy,compact?16:18,700)
 for(let i=1;i<=12;i++){
  const [x,y]=xy(i),here=node===i&&!travels,visited=path.includes(i)&&!(travels&&i===node)
  const skip=k<10&&k===i&&!active
  const c=visited?teal:skip?coral:i===11?navy:'#8d96a4'
  if(i===11)body+=ring(x,y,r+5,'none',navy,1.8)
  if(here&&i!==11)body+=ring(x,y,r+5,'none',teal,1.6)
  body+=ring(x,y,r,here?teal:visited?'#daebe4':skip?'#f9e7da':paper,c,visited||skip||i===11?2:1.45)
  body+=type(x,y+(compact?5.6:6.8),i,here?'white':visited||skip?c:ink,compact?16:19,visited||i===11||skip?700:400)
 }
 if(travels){
  const [x,y]=point(k,node,motion)
  body+=ring(x,y,compact?7:9,teal,paper,2.8)
 }
 return {body,w,h}
}
if(!host)return
const get=s=>host.querySelector(s),buttons=[...document.querySelectorAll('.switch-task button')]
buttons.forEach((b,i)=>b.onclick=()=>{
 buttons.forEach((item,j)=>item.setAttribute('aria-pressed',i===j))
 document.querySelector('#table-1').classList.toggle('symmetric',!!i)
})
const route=[...host.querySelectorAll('.reroute button')], net=get('#network'), output=get('.walk-state'), go=get('#gplay'), list=get('.edge-list')
const small=matchMedia('(max-width:540px)'),quiet=matchMedia('(prefers-reduced-motion:reduce)')
let k=3,other=false,playing=false,frame,wait
const edgeButtons=Array.from({length:10},(_,i)=>{
 const item=document.createElement('button')
 item.onclick=()=>jump(i+1)
 list.appendChild(item)
 return item
})
function paint(t=1){
 const {body,w,h}=scene(other,k,small.matches,t)
 net.setAttribute('viewBox','0 0 '+w+' '+h)
 net.innerHTML=body
}
function draw(animate=false){
 const {dest,moves,path}=scan(other,k)
 route.forEach((b,i)=>b.setAttribute('aria-pressed',!!i===other))
 edgeButtons.forEach((b,i)=>{
  b.textContent=(i+1)+'→'+dest[i]
  b.className=i>=k?'':moves[i]?'taken':'skipped'
  b.setAttribute('aria-label','Read edge '+(i+1)+' to '+dest[i])
  if(i+1===k)b.setAttribute('aria-current','step')
  else b.removeAttribute('aria-current')
 })
 net.setAttribute('aria-label','Path from '+path.join(' to ')+'. Target 11. '+k+' of 10 edges read.')
 output.textContent=explain(other,k)
 output.className='walk-state '+(k===10?(other?'miss':'hit'):k===9&&!other?'hit':'')
 go.textContent=playing?'Pause':k===10?'Replay':'Play'
 get('#gback').disabled=k===0
 get('#gnext').disabled=k===10
 cancelAnimationFrame(frame)
 if(!animate||!moves[k-1]||quiet.matches){paint();return}
 const time=performance.now()
 function travel(now){
  const u=Math.max(0,Math.min(1,(now-time)/480))
  paint(u*u*(3-2*u))
  if(u<1)frame=requestAnimationFrame(travel)
 }
 travel(time)
}
function stop(){clearTimeout(wait);playing=false}
function jump(n){stop();const animate=n===k+1;k=Math.min(10,Math.max(0,n));draw(animate)}
function advance(){
 if(k<10)k++
 if(k===10)stop()
 draw(true)
 if(playing)wait=setTimeout(advance,1180)
}
route.forEach((b,i)=>b.onclick=()=>{
 if(!!i===other)return
 stop();other=!!i;draw()
})
go.onclick=()=>{
 if(playing){stop();draw();return}
 playing=true
 if(k===10){k=0;draw();wait=setTimeout(advance,680)}
 else advance()
}
get('#gstart').onclick=()=>jump(0)
get('#gback').onclick=()=>jump(k-1)
get('#gnext').onclick=()=>jump(k+1)
get('#gfinal').onclick=()=>jump(10)
small.addEventListener('change',()=>draw())
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){stop();draw()}})
draw()
})()
