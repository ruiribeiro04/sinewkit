const byId = id => document.getElementById(id)
const pad = byId('pad'), calm = byId('calm')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
calm.checked = reduced.matches
for(let n=0;n<14;n++){
  const ring = document.createElement('i')
  ring.style.transform = 'rotate('+9*n+'deg)'
  byId('rings').append(ring)
}
let x=0, y=0
const clamp = v => Math.round(Math.max(-1,Math.min(1,v))*100)/100
function show(a,b){
  x=clamp(a)
  y=clamp(b)
  const rx=calm.checked?0:-20*y, ry=calm.checked?0:20*x
  byId('card').style.transform='rotateX('+rx+'deg) rotateY('+ry+'deg)'
  byId('x').textContent=x.toFixed(2)
  byId('y').textContent=y.toFixed(2)
  byId('reduce').textContent=String(calm.checked)
  byId('rx').textContent=rx.toFixed(1)+'°'
  byId('ry').textContent=ry.toFixed(1)+'°'
}
function drag(e){
  const r=pad.getBoundingClientRect()
  show(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1)
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);drag(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))drag(e)}
pad.onkeydown=e=>{
  const keys={ArrowUp:[x,y-.1],ArrowDown:[x,y+.1],ArrowLeft:[x-.1,y],ArrowRight:[x+.1,y],Home:[0,0]}
  if(Object.hasOwn(keys,e.key)){e.preventDefault();show(...keys[e.key])}
}
byId('reset').onclick=()=>show(0,0)
calm.onchange=()=>show(x,y)
reduced.onchange=e=>{calm.checked=e.matches;show(x,y)}
byId('copy').onclick=async e=>{
  const button=e.currentTarget
  try{await navigator.clipboard.writeText(byId('cmd').textContent);button.textContent='Copied'}
  catch{getSelection().selectAllChildren(byId('cmd'));button.textContent='Selected'}
  setTimeout(()=>button.textContent='Copy',2000)
}
show(.55,-.35)
