(() => {
 const dial=document.querySelector('.dial'),needle=document.querySelector('.needle')
 if(!dial||!needle)return
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
 let x=null,y=null,angle=-42,goal=-42,frame=0
 function tick(){
   const delta=Math.atan2(Math.sin((goal-angle)*Math.PI/180),Math.cos((goal-angle)*Math.PI/180))*180/Math.PI
   angle+=reduce.matches||Math.abs(delta)<.2?delta:delta*.26
   needle.style.transform='rotate('+angle+'deg)'
   frame=Math.abs(delta)>.2&&!reduce.matches?requestAnimationFrame(tick):0
 }
 function point(){
   if(x===null)return
   const box=dial.getBoundingClientRect(),dx=x-box.left-box.width/2,dy=y-box.top-box.height/2
   if(Math.hypot(dx,dy)<2)return
   goal=Math.atan2(dy,dx)*180/Math.PI
   if(!frame)frame=requestAnimationFrame(tick)
 }
 const aim=e=>{x=e.clientX;y=e.clientY;point()}
 window.addEventListener('pointermove',aim,{passive:true})
 window.addEventListener('pointerdown',aim,{passive:true})
 window.addEventListener('scroll',point,{passive:true})
 window.addEventListener('resize',point)
})()
