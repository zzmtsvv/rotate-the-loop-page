const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false;
const $=s=>document.querySelector(s), red='#db492a',green='#007e68',blue='#3659cc',ink='#141d30',mut='#515d6b',pi=Math.PI;
function path(pts,c,w=1,o=1,f='none',extra=''){return '<path d="M'+pts.map(p=>p.map(n=>n.toFixed(2)).join(' ')).join(' L')+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>'}
function line(a,b,...v){return path([a,b],...v)}
const dot=([x,y],r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
function label(x,y,str,c=ink,size=19,align='middle',face='IBM Plex Sans, system-ui, sans-serif'){return '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+c+'" font-size="'+size+'" font-family="'+face+'">'+str+'</text>'}
function arrow(a,b,c,w=3,h=14){
 let d=Math.atan2(b[1]-a[1],b[0]-a[0]),pt=(l,i)=>[b[0]-l*Math.cos(d)-i*Math.sin(d),b[1]-l*Math.sin(d)+i*Math.cos(d)]
 return line(a,pt(h*.72,0),c,w)+path([b,pt(h,h*.36),pt(.80*h,0),pt(h,-h*.36),b],c,1,1,c)}
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
let origin=2
// Keep the depth axis, camera, arrow scale and colors fixed between writes.
const passCenter=t=>[65+(t-2)*51,195-4.8*(t-2)]
function helix(n){
 const green='#006f5b',end='#303874'
 const P=(t,a,r=102)=>{
  const [x,y]=passCenter(t),u=r*.204*Math.cos(a),v=-r*Math.sin(a)
  return [x+u+.094*v,y+v-.094*u]
 }
 const tip=t=>P(t,1.54+(t-origin)*.92,102*Math.pow(.957,t-origin))
 let s='<defs><linearGradient id="threadColor" x1="0" x2="1" y1="0" y2="0"><stop stop-color="'+green+'"/><stop offset="1" stop-color="'+end+'"/></linearGradient></defs>'
 s+=arrow(passCenter(1.09),passCenter(12.92),'#788191',1.35,10)
 for(let t=2;t<=12;t++){
  const active=t>=origin&&t<=n,ring=range(73,i=>P(t,i*pi/36))
  const stroke=t===origin?green:t===n?end:active?'#82929e':'#d3d4cf'
  s+=path(ring,stroke,t===origin||t===n?1.55:1,active?.68:.78)
  s+=dot(passCenter(t),active?3.15:2.3,active?ink:'#aaadae')
  if(t>origin&&t<n-.2)s+=arrow(passCenter(t),tip(t),'#658891',2.1,11)
 }
 if(n>origin){
   const count=Math.ceil((n-origin)*26)
   const points=range(count+1,i=>tip(origin+i/count*(n-origin)))
   s+=path(points,'url(#threadColor)',4.2)
   for(let k=origin+1;k<n-.1;k++)s+=dot(tip(k),5,'#f5f3eb')+dot(tip(k),3.2,end)
 }
 s+=arrow(passCenter(origin),tip(origin),green,4.7,16)
 if(n>origin)s+=arrow(passCenter(n),tip(n),end,4.7,16)
 const [x,y]=passCenter(origin),[rx,ry]=passCenter(n)
 const font=globalThis.matchMedia?.('(max-width: 550px)').matches?25:18
 s+=label(x,y+132,'Write '+origin,green,font)
 s+=label(rx,ry-116,'Read '+Math.floor(n),end,font)
 return s
}
const slider=$('#depthslider'),run=$('#play')
let timer=null,depth=10,goal=10
function showDepth(n){
 depth=Math.max(origin,Math.min(12,n))
 const step=Math.floor(depth),k=step-origin
 $('#plot').innerHTML=helix(depth)
 slider.value=step
 slider.style.setProperty('--progress',(step-2)/10*100+'%')
 $('#step').value='Pass '+step
 const status=k===0?'The signal starts here.':k+' '+(k===1?'rotation':'rotations')+' from pass '+origin+' to pass '+step+'.'
 if($('#remaining').textContent!==status)$('#remaining').textContent=status
 $('#plot').setAttribute('aria-label',status+' The green vector marks the write and the indigo vector the read.')
}
function stopDepth(){
 if(timer!==null)cancelAnimationFrame(timer)
 timer=null
 run.textContent=depth<=origin?'Play':'Replay'
}
run.onclick=()=>{
 if(timer!==null){stopDepth();run.textContent='Resume';return}
 const resume=run.textContent==='Resume'
 if(!resume)goal=depth<=origin?12:Math.round(depth)
 const initial=resume?depth:origin
 const start=performance.now()
 run.textContent='Pause'
 function frame(time){
  const v=Math.min(goal,initial+Math.max(0,time-start)/540)
  showDepth(reduced?Math.floor(v):v)
  if(v>=goal)stopDepth()
  else timer=requestAnimationFrame(frame)
 }
 frame(start)
}
function writeAt(k){
 origin=k
 $('#early').setAttribute('aria-pressed',k===2)
 $('#late').setAttribute('aria-pressed',k===7)
}
slider.oninput=()=>{
 const k=+slider.value
 if(k<origin)writeAt(2)
 showDepth(k);stopDepth()
}
for(const [id,k] of [['early',2],['late',7]]){
 $('#'+id).onclick=()=>{
  writeAt(k);showDepth(depth<origin?10:Math.round(depth));stopDepth()
 }
}
showDepth(10)

function geometry(n){
 let s='';for(let j=0;j<2;j++){
 let x=190+380*j,c=[x,132],a=j?.49*n:0,rx=105*(j?.934:.971)**n,ry=105*(j?.934:.60)**n,col=j?green:blue;
 let p=t=>[x+rx*Math.cos(a+t),132-ry*Math.sin(a+t)];
 s+=dot(c,105,'#efede5')+path(range(81,i=>[x+105*Math.cos(i*pi/40),132+105*Math.sin(i*pi/40)]),'#bec0b9',1.3)
 s+=line([x-121,132],[x+121,132],'#bec0b9')+line([x,11],[x,253],'#bec0b9')
 s+=path(range(101,i=>p(pi*i/50)),col,1.75)+arrow(c,p(.79),col,4.4,16)+arrow(c,p(-.63),ink,4.4,16)+dot(c,4.6,ink)
 s+=label(x,285,j?'Rotate the Loop':'Parcae',col,26)
 }
 $('#arrows').innerHTML=s;$('#passes').style.setProperty('--progress',(n/8*100)+'%');$('#passcount').value=n+' / 8'
}
$('#passes').oninput=e=>geometry(+e.target.value);geometry(4)
let swaps=0,selected=null;
const tokens=$('#tokens'),color=[blue,red,green,'#bf790b','#8650a7'];
function update(){
 $('#swapcount').textContent=swaps+' swap'+(swaps===1?'':'s');$('#even').textContent=swaps%2?'A₅   ×':'A₅   ✓';$('#even').className=swaps%2?'odd':'';
 $('#tip').textContent=selected?'Pick a second object, or tap the first again to cancel.':swaps===0?'Select two objects to exchange their positions.':swaps%2?'Odd number of swaps. This order belongs to S₅ only.':'Even number of swaps. This order belongs to both groups.'
 Array.from(tokens.children).forEach((b,i)=>{b.setAttribute('aria-pressed',b===selected);b.setAttribute('aria-label','Object '+b.textContent+' in position '+(i+1))})
}
function reset(){
 selected=null;swaps=0;tokens.replaceChildren()
 color.forEach((c,i)=>{let b=document.createElement('button');b.className='token';b.style.background=c;b.style.color='#fff';b.textContent=i+1;tokens.append(b);
 b.onclick=()=>{if(!selected){selected=b;update();return}
 if(b!==selected){const a=selected,d=a.offsetLeft-b.offsetLeft,holder=document.createTextNode('');a.replaceWith(holder);b.replaceWith(a);holder.replaceWith(b);
 if(!reduced)[a,b].forEach((z,j)=>{
  const side=j?-1:1
  const points=range(21,i=>{
   const p=i/20,t=p*p*(3-2*p)
   return {transform:'translate('+d*side*(1-t)+'px,'+side*Math.sin(t*pi)*Math.min(z.offsetWidth*.54,41)+'px)'}
  })
  z.animate(points,{duration:540,easing:'linear'})
 })
 swaps++;b.focus({preventScroll:true})}
 selected=null;update()}
 });update()
}
reset();$('#reset').onclick=reset;
const viewer=$('#viewer'),sheet=$('#sheet'),large=$('#large'),zoom=$('#magnify')
function resizeImage(big){
 sheet.classList.toggle('actual',big)
 zoom.textContent=big?'Fit to screen':'Zoom in'
 sheet.scrollLeft=sheet.scrollTop=0
}
document.querySelectorAll('[data-name]').forEach(b=>b.onclick=()=>{
 const img=b.closest('figure').querySelector('img')
 large.src=img.src;large.alt=img.alt;resizeImage(false);viewer.showModal()
})
zoom.onclick=()=>resizeImage(!sheet.classList.contains('actual'))
large.onclick=zoom.onclick
$('#close').onclick=()=>viewer.close()
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
const bib=$('#bib'),copyLabel=$('#copy-label')
let notice
function selectBib(){
 const selection=window.getSelection(),range=document.createRange()
 bib.focus({preventScroll:true});range.selectNodeContents(bib)
 selection.removeAllRanges();selection.addRange(range)
}
bib.onclick=()=>{if(window.getSelection().isCollapsed)selectBib()}
bib.onkeydown=e=>{
 if(e.key==='Enter'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='a')){
  e.preventDefault();selectBib()
 }
}
$('#copy').onclick=async()=>{
 let ok=false
 try{await navigator.clipboard.writeText(bib.textContent);ok=true}
 catch{
  selectBib()
  try{ok=document.execCommand('copy')}catch{}
 }
 copyLabel.textContent=ok?'Copied':'Text selected'
 clearTimeout(notice)
 notice=setTimeout(()=>copyLabel.textContent='Copy BibTeX',2200)
}
const menu=$('#contents')
function closeMenu(){menu.setAttribute('aria-expanded','false')}
menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}
})
const links=Array.from(document.querySelectorAll('nav a'));
function selectSection(){
 let current=links[0];
 for (const a of links)if($(a.hash).getBoundingClientRect().top<100)current=a;
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)current=links[links.length-1];
 for(const a of links){
  if(a===current)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current')
 }
}
if(links.length){
 for(const link of links)link.addEventListener('click',closeMenu)
 addEventListener('scroll',selectSection,{passive:true});
 addEventListener('resize',selectSection);selectSection()
}

