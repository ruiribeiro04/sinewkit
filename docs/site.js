const el = id => document.getElementById(id)
const agent = el('cmd').textContent.replace('\u00a0',' ')
const modes = document.querySelectorAll('[data-mode]')
for (const button of modes) {
  button.onclick = () => {
    for (const other of modes) other.setAttribute('aria-pressed', String(other === button))
    el('cmd').textContent = button.dataset.mode === 'agent' ? agent : el('shell').textContent
  }
}
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('cmd').textContent)
    el('copy').textContent = 'Copied'
  } catch {
    getSelection().selectAllChildren(el('cmd'))
    el('copy').textContent = 'Selected'
  }
  setTimeout(() => { el('copy').textContent = 'Copy' }, 1600)
}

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
  if (motion) tilt(x,y)
  if (active === 'button') counter(0)
  if (active === 'switch') theme(5)
  if (active === 'slider') slider(6)
  if (scroll && pages.includes(hash)) el('components').scrollIntoView()
}
async function load() {
  try {
    const response = await fetch('media/sinewkit.wasm')
    if (!response.ok) throw Error('HTTP '+response.status)
    const {instance} = await WebAssembly.instantiate(await response.arrayBuffer(),{})
    wasm = instance.exports
    handle = wasm.open_ui()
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
