const el = id => document.getElementById(id)
const tabs = [...document.querySelectorAll('.tabs a')]
const pages = tabs.map(link => link.hash.slice(1))
const pad = el('pad')
const calm = el('calm')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
calm.checked = reduced.matches
let x = .5, y = -.35, active = 'motion'
let wasm, handle
const change = (event, value = 0) => wasm.change(handle, event, value)
function tilt(a, b) {
  x = Math.round(Math.max(-1, Math.min(1, a)) * 100) / 100
  y = Math.round(Math.max(-1, Math.min(1, b)) * 100) / 100
  const rx = wasm.angle(x, y, +calm.checked, 0)
  const ry = wasm.angle(x, y, +calm.checked, 1)
  el('card').style.transform = 'rotateX('+rx+'deg) rotateY('+ry+'deg)'
  el('result').textContent = 'X '+rx.toFixed(1)+'°    Y '+ry.toFixed(1)+'°'
  el('code').textContent = 'sinewkit.tilt(\n    bone.Pose {},\n    '+x.toFixed(2)+', '+y.toFixed(2)+',\n    20.0, '+calm.checked+'\n)'
}
let pointer = null, bounds
function drag(event) {
  if (pointer !== event.pointerId) return
  tilt(2*(event.clientX-bounds.left)/bounds.width-1, 2*(event.clientY-bounds.top)/bounds.height-1)
}
function release(event) {
  if (event.pointerId != null && event.pointerId !== pointer) return
  pointer = null
  document.body.classList.remove('dragging')
}
pad.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0 || !wasm) return
  event.preventDefault()
  pad.focus({preventScroll:true})
  getSelection()?.removeAllRanges()
  bounds = pad.getBoundingClientRect()
  pointer = event.pointerId
  pad.setPointerCapture(pointer)
  document.body.classList.add('dragging')
  drag(event)
}
pad.onpointermove = drag
pad.onpointerup = pad.onpointercancel = pad.onlostpointercapture = release
window.addEventListener('blur',release)
pad.ondragstart = () => false
pad.onkeydown = event => {
  const keys = {ArrowUp:[x,y-.1], ArrowDown:[x,y+.1], ArrowLeft:[x-.1,y], ArrowRight:[x+.1,y], Home:[0,0]}
  if (Object.hasOwn(keys,event.key)) {
    event.preventDefault()
    tilt(...keys[event.key])
  }
}
el('reset').onclick = () => tilt(0,0)
calm.onchange = () => tilt(x,y)
reduced.onchange = () => {
  calm.checked = reduced.matches
  if (wasm && ['fan','flip','inspect'].includes(active)) study()
  if (wasm && active === 'motion') tilt(x,y)
}

function counter(event) {
  change(event)
  const bytes = []
  for (let i=0; i<128; ++i) {
    const byte = wasm.read_byte(handle,i)
    if (!byte) break
    bytes.push(byte)
  }
  const [count, add, reset] = new TextDecoder().decode(Uint8Array.from(bytes)).split('|')
  el('count').textContent = count
  el('add').textContent = add
  el('clear').textContent = reset
  el('code').textContent = 'v.button("add", "One more",\n    .Add, bone.Style {})'
  el('result').textContent = 'panel/value = '+count
}
el('add').onclick = () => counter(1)
el('clear').onclick = () => counter(2)
function theme(event) {
  const on = Boolean(change(event, +el('theme').checked))
  el('theme').checked = on
  el('paper').classList.toggle('dark',on)
  el('code').textContent = 'v.switch("theme", s.dark,\n    bone.rgb(0xE23022)) {\n    on => .Dark(on)\n}'
  el('result').textContent = 's.dark = '+on
}
el('theme').onchange = () => theme(3)
for (let i=0; i<64; i++) el('wave').append(document.createElement('i'))
function slider(event) {
  const amount = change(event, el('level').valueAsNumber/100)
  el('level').value = Math.round(amount*100)
  el('code').textContent = 'v.slider("level", s.amount,\n    bone.rgb(0xE23022),\n    bone.Style { width: 240.0 }\n) { x => .Amount(x) }'
  el('result').textContent = 's.amount = '+amount.toFixed(2)
  Array.from(el('wave').children).forEach((bar,i) => {
    bar.style.height = 2+amount*150*Math.abs(Math.sin(i*.17)*Math.cos(i*.32))+'px'
  })
}
el('level').oninput = () => slider(4)
function select(scroll) {
  const hash = location.hash.slice(1)
  if (pages.includes(hash)) active = hash
  for (const [i,page] of pages.entries()) {
    el(page).hidden = active !== page
    if (active === page) tabs[i].setAttribute('aria-current','page')
    else tabs[i].removeAttribute('aria-current')
  }
  const motion = active === 'motion'
  el('src').href = 'https://github.com/ruiribeiro04/sinewkit/blob/main/'+(motion?'sinewkit/tilt.blood':'web/web.blood')
  el('src').textContent = (motion?'tilt':'web')+'.blood ↗'
  el('hint').textContent = {
    motion:'Drag or tap the card. Use the arrow keys to tilt and Home to reset.',
    button:'Each tap dispatches a message. The label and count come back from the Blood view tree.',
    switch:'Flip the switch to change the ink and paper colors.',
    slider:'Adjust the range. Each bar uses the amplitude returned by Blood.'
  }[active]
  if (['fan','flip','inspect'].includes(active)) {
    el('src').href = 'https://github.com/ruiribeiro04/sinewkit/blob/main/sinewkit/collection.blood'
    el('src').textContent = 'collection.blood ↗'
    study()
  }
  if (motion) tilt(x,y)
  if (active === 'button') counter(0)
  if (active === 'switch') theme(5)
  if (active === 'slider') slider(6)
  if (scroll && pages.includes(hash)) el('components').scrollIntoView()
}
async function load() {
  try {
    const response = await fetch('media/sinewkit.wasm?v=5')
    if (!response.ok) throw Error('HTTP '+response.status)
    const {instance} = await WebAssembly.instantiate(await response.arrayBuffer(),{})
    wasm = instance.exports
    handle = wasm.open_ui()
    mountStudies(wasm)
    mountReview(wasm)
    el("liveOnly").disabled=false
    renderIndex()
    el('preview').hidden = false
    select(true)
    el('status').textContent = 'Blood / WebAssembly'
    el('status').dataset.ready = ''
    window.addEventListener('hashchange',()=>select(true))
    for (const tab of tabs) tab.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      history.pushState(null,'',tab.hash)
      select(false)
    }
  } catch (error) {
    el('preview').hidden = true
    el('status').textContent = 'Preview unavailable. Reload over HTTPS or localhost.'
    console.error(error)
  }
}
load()

function study() {
  if (!wasm) return
  const read = id => el(id).valueAsNumber / 100
  const quiet = reduced.matches
  const sample = (a,b,c) => wasm.sample(['fan','flip','inspect'].indexOf(active),a,b,+quiet,c)
  const show = (code,result,hint) => {
    el('code').textContent = 'sinewkit.'+code
    el('result').textContent = result
    el('hint').textContent = hint
  }
  if (active === 'fan') {
    const k = read('spread')
    document.querySelectorAll('#fan i').forEach((item,i)=>{
      const slot = i/2-1
      item.style.transform = 'translate('+sample(slot,k,0)+'px,'+sample(slot,k,1)+'px) rotate('+sample(slot,k,2)+'deg)'
    })
    show('fan(\n    slot, 120.0, 32.0,\n    '+k.toFixed(2)+', '+quiet+'\n)', 'Outer angle '+sample(1,k,2).toFixed(1)+'°','Five slots from −1 to 1. Spread bends the row while keeping the center fixed.')
  }
  if (active === 'flip') {
    const t = read('turn'), back = sample(t,0,7)
    el('face').classList.toggle('back',!!back)
    el('face').dataset.face = back ? 'II' : 'I'
    el('face').style.transform = 'perspective(700px) rotateY('+sample(t,0,4)+'deg)'
    show('flip('+t.toFixed(2)+', '+quiet+')',back?'Reverse':'Front','Swap the artwork halfway through the turn to keep the reverse readable.')
  }
  if (active === 'inspect') {
    const a=2*read('lx')-1, b=2*read('ly')-1
    const style=el('lens').style
    style.transform='perspective(700px) rotateX('+sample(a,b,3)+'deg) rotateY('+sample(a,b,4)+'deg)'
    style.setProperty('--beam',quiet?'transparent':'radial-gradient(circle at '+sample(a,b,5)*100+'% '+sample(a,b,6)*100+'%, #fff9, transparent 56%)')
    show('inspect(\n    bone.Pose {},\n    '+a.toFixed(2)+', '+b.toFixed(2)+', '+quiet+'\n)','Light '+sample(a,b,5).toFixed(2)+' / '+sample(a,b,6).toFixed(2),'Move the light across the print. The pose follows both axes.')
  }
  if (quiet) el('hint').textContent+=' System reduced motion is on.'
}
for (const id of ['spread','turn','lx','ly']) el(id).oninput=study

let collection = 'All'
const node = (tag,text) => Object.assign(document.createElement(tag),{textContent:text})
for (const name of ['All','SinewKit','Bone Native','Blood Native']) {
  const button = node('button',name)
  button.onclick = () => { collection=name; renderIndex() }
  el('origins').append(button)
}
for (const group of [...new Set(catalog.map(row=>row[2]))].sort()) el('family').add(new Option(group,group))
function renderIndex() {
  for (const button of el('origins').children) button.setAttribute('aria-pressed',String(button.textContent===collection))
  const query = el('query').value.toLowerCase().trim()
  const family = el('family').value
  const rows = el('rows')
  rows.replaceChildren()
  for (const row of catalog) {
    const [key,origin,group,path,signature,doc] = row
    if (collection!=='All' && origin!==collection || family && family!==group || !row.join(' ').toLowerCase().includes(query)) continue
    const entry = document.createElement('details')
    const title = document.createElement('summary')
    title.append(node('b',key),node('span',group),node('span',origin))
    entry.append(title,node('code',signature))
    if (wasm) attachFixture(entry,key,wasm)
    if (el("liveOnly").checked && !entry.hasAttribute("data-live")) continue
    if (doc) entry.append(node('p',doc))
    const source = node('a',path+' ↗')
    source.href='https://github.com/ruiribeiro04/sinewkit/blob/main/'+path
    entry.append(source)
    if (["chip","card","progress","progress_ring"].includes(key)) { const link=node("a","Review card ↑"); link.href="#review"; entry.append(link) }
    if (['tilt','fan','flip','inspect','button','switch','slider',...samples.map(item=>item[0])].includes(key)) {
      const demo=node('a','Live study ↑')
      demo.href='#'+(key==='tilt'?'motion':key)
      entry.append(demo)
    }
    rows.append(entry)
  }
  el('total').textContent=rows.childElementCount+' / '+catalog.length
  if (!rows.childElementCount) rows.append(node('p','No matches. Clear the search or change collection.'))
}
el("liveOnly").onchange=renderIndex
el('query').oninput=el('family').onchange=renderIndex
renderIndex()

function mountReview(w) {
  const ui = w.open_ui()
  const card = el('review')
  el('due').onclick = () => {
    const due = !!w.change(ui,7,0)
    el('due').setAttribute('aria-pressed',String(due))
    el('deck').textContent = due ? 'Due today' : 'Full deck'
  }
  function paint() {
    const percent = Math.round(100*w.change(ui,4,el('fraction').value/100))
    const rgb = w.swatch(el('hue').value/360) & 0xffffff
    card.style.setProperty('--tone','#'+rgb.toString(16).padStart(6,'0'))
    card.style.setProperty('--part',percent+'%')
    el('done').value = percent
    el('ring').textContent = percent+'%'
  }
  el('fraction').oninput = el('hue').oninput = paint
  paint()
  card.hidden = false
}
