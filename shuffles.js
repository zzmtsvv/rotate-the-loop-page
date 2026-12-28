// Each entry maps disc identity to row. Same sequence as the Axis × Track master.
function sequence(oddFirst){
 const cycles=[[0,2,3],[1,4,2],[0,3,1],[1,2,3],[0,4,3],[1,3,4],[0,2,4]]
 const states=[[0,1,2,3,4],oddFirst?[1,0,2,3,4]:[1,0,2,4,3]]
 for(let i=1;i<128;i++){
   const c=cycles[(i*3+Math.floor(i/5))%7]
   states.push(states[i].map(row=>c.includes(row)?c[(c.indexOf(row)+1)%3]:row))
 }
 return states
}
const trails=[sequence(false),sequence(true)]
function orderOf(positions){return [0,1,2,3,4].map(i=>positions.indexOf(i)+1)}
// The moving discs use the very same cubic curves as the static trails.
function braidScene(states,k,chosen,compact){
 const count=compact?4:6,W=compact?430:660,dx=(W-66)/(count-1),X=i=>33+i*dx,Y=k=>72+61*k
 const firstAt=v=>Math.min(129-count,Math.max(0,v-count+2))
 const first=firstAt(k),next=firstAt(Math.min(128,k+1)),last=next+count-1
 const discs=[0,1,2,3,4].sort((a,b)=>(a===chosen)-(b===chosen))
 const paths=[]
 for(let m=first;m<last;m++)for(const j of discs){
   const x=X(m-first),a=Y(states[m][j]),b=Y(states[m+1][j])
   const d='M'+x+' '+a+' C'+(x+dx*.5)+' '+a+' '+(x+dx*.5)+' '+b+' '+(x+dx)+' '+b
   const alpha=(chosen===-1||chosen===j?1:.12)*(m<=k?1:.24)
   paths.push('<g fill="none" opacity="'+alpha+'"><path d="'+d+'" stroke="#f5f3eb" stroke-width="11"/><path d="'+d+'" stroke="'+color[j]+'" stroke-width="'+(chosen===j?6:4)+'"/></g>')
 }
 for(let m=first;m<=last;m++){
   const x=X(m-first)
   paths.push(label(x,28,m===0?'Start':m,mut,19))
   for(const j of discs){
     const y=Y(states[m][j]),alpha=(chosen===-1||chosen===j?1:.26)*(m>k?.56:1)
     paths.push('<g opacity="'+alpha+'">'+dot([x,y],20,'#f5f3eb')+dot([x,y],18,color[j])+label(x,y+7,j+1,'white',19)+'</g>')
   }
 }
 const lift=discs.map(j=>{
   const a=Y(states[k][j]),b=Y(states[Math.min(128,k+1)][j])
   return {a,b,head:'<g opacity="'+(chosen===-1||chosen===j?1:.35)+'" transform="translate(',body:dot([0,0],24,'#f5f3eb')+dot([0,0],22,color[j])+label(0,8,j+1,'white',22)+'</g>'}
 })
 function motion(t){
  const h=t*t*(3-2*t),x=X(k-first)+dx*(1.5*t-1.5*t*t+t*t*t-(next-first)*t)
  return {x,scroll:-(next-first)*dx*t,discs:lift.map(o=>o.head+x+' '+(o.a+(o.b-o.a)*h)+')">'+o.body).join('')}
 }
 const m=motion(0)
 const svg='<rect class="column" x="'+(m.x-30)+'" y="3" width="60" height="345" rx="28" fill="#141d30" opacity=".06"/><g class="rails">'+paths.join('')+'</g><g class="runners">'+m.discs+'</g>'
 return {svg,motion}
}
function braid(states,n,chosen,compact){return braidScene(states,n,chosen,compact).svg}
function bindSequence(){
 const mode=[$('#a5'),$('#s5')],slider=$('#move'),go=$('#run128'),track=$('#braid'),focus=$('#follow')
 const narrow=matchMedia('(max-width: 540px)')
 let n=4,which=0,selected=-1,clock=null,playing=false,progress=4,lastTick=0,scene,base=-1
 let column,rails,runners
 function draw(v=n,force=true){
   const states=trails[which],compact=narrow.matches,k=Math.floor(v)
   if(force||base!==k){
     base=k
     scene=braidScene(states,k,selected,compact)
     track.setAttribute('viewBox','0 0 '+(compact?430:660)+' 354')
     track.innerHTML=scene.svg
     column=track.querySelector('.column');rails=track.querySelector('.rails');runners=track.querySelector('.runners')
   }
   if(v!==k||!force){
     const m=scene.motion(v-k)
     column.setAttribute('x',m.x-30)
     rails.setAttribute('transform','translate('+m.scroll+' 0)')
     runners.innerHTML=m.discs
   }
   if(!force&&n===k)return
   n=k
   const order=orderOf(states[n]).join('  ')
   track.setAttribute('aria-label','Order at shuffle '+n+', top to bottom: '+order)
   slider.value=n;slider.style.setProperty('--progress',n/128*100+'%')
   $('#count').value=n+' / 128'
   $('#back').disabled=n===0;$('#next').disabled=n===128
   $('#current').textContent=(n===128?'Final order':n===0?'Starting order':'After shuffle '+n)+'   ·   '+order
   $('#trailnote').textContent=selected===-1?(which?'S₅ example. The first shuffle swaps positions 1 and 2 only.':'A₅ example. The first shuffle swaps positions 1 and 2, then 4 and 5.'):'Disc '+(selected+1)+' is in position '+(states[n][selected]+1)+' of 5.'
   go.textContent=playing?'Pause':n===128?'Replay':n===0?'Play all':'Play'
   mode.forEach((b,i)=>b.setAttribute('aria-pressed',which===i))
 }
 function stop(){if(clock!==null)cancelAnimationFrame(clock);clock=null;playing=false}
 function seek(k){stop();progress=Math.max(0,Math.min(128,k));draw(progress)}
 function moveOne(k){
   const start=n,end=Math.max(0,Math.min(128,k))
   if(reduced||start===end){seek(end);return}
   stop()
   const from=performance.now()
   function animate(time){
     const t=Math.min(1,Math.max(0,(time-from)/450))
     if(t>=1){seek(end);return}
     const v=start+(end-start)*t*t*(3-2*t)
     draw(v,false)
     clock=requestAnimationFrame(animate)
   }
   clock=requestAnimationFrame(animate)
 }
 function frame(time){
   const dt=Math.min(80,Math.max(0,time-lastTick));lastTick=time
   const ms=reduced?600:progress<5||progress>=124?680:240
   progress=Math.min(128,progress+dt/ms)
   if(progress>=128){seek(128);return}
   if(!reduced||Math.floor(progress)!==n)draw(reduced?Math.floor(progress):progress,false)
   clock=requestAnimationFrame(frame)
 }
 function play(){
   if(playing){seek(Math.round(progress));return}
   seek(n===128?0:n)
   playing=true;lastTick=performance.now();draw()
   clock=requestAnimationFrame(frame)
 }
 mode.forEach((b,i)=>b.onclick=()=>{which=i;seek(n)})
 slider.oninput=()=>seek(+slider.value)
 go.onclick=play
 $('#back').onclick=()=>moveOne(n-1);$('#next').onclick=()=>moveOne(n+1)
 $('#first').onclick=()=>seek(0);$('#last').onclick=()=>seek(128)
 focus.onchange=()=>{selected=+focus.value;draw(n)}
 narrow.addEventListener('change',()=>seek(n))
 document.addEventListener('visibilitychange',()=>{if(document.hidden)seek(n)})
 draw()
}
bindSequence()
