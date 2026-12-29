import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const mod = new WebAssembly.Module(readFileSync(new URL('../docs/media/sinewkit.wasm',import.meta.url)))
assert.deepEqual(WebAssembly.Module.imports(mod), [])
const w = new WebAssembly.Instance(mod,{}).exports
const a=w.open_ui(), b=w.open_ui()
const labels=()=> {
  const bytes=[]
  for(let i=0;i<100;i++){
    const c=w.read_byte(a,i)
    if(!c) return new TextDecoder().decode(Uint8Array.from(bytes))
    bytes.push(c)
  }
  throw Error('Unterminated label')
}
assert.equal(w.change(a,0,0),0)
assert.equal(labels(),'0|One more|Reset')
assert.equal(w.change(a,1,0),1)
assert.equal(w.change(a,1,0),2)
assert.equal(labels(),'2|One more|Reset')
assert.equal(w.change(b,0,0),0)
assert.equal(w.change(a,3,1),1)
assert.equal(w.change(a,4,.75),.75)
assert.equal(w.change(a,5,0),1)
assert.equal(w.change(a,6,0),.75)
assert.equal(w.change(a,2,0),0)
assert.equal(w.angle(2,-.5,0,0),10)
assert.equal(w.angle(2,-.5,0,1),20)
assert.equal(w.angle(2,-.5,1,1),0)
console.log('Wasm preview passed')
assert.equal(w.sample(0,-1,1,0,2),-22)
assert.equal(w.sample(0,1,1,1,2),0)
assert.equal(w.sample(1,.51,0,0,7),1)
assert.equal(w.sample(1,.49,0,0,7),0)
assert.equal(w.sample(2,-1,1,0,6),1)

function study(kind,indices){
  return indices.reduce((s,i)=>w.study_step(kind,s,i),0)
}
const cases=[
  [[0,2,0],20],[[2,0,1],35],[[0,2],0],[[2],1440*16+4],
  [[2,2],0],[[0,2,1,3],15],[[3,1],14],[[1],39],
  [[1,1],34],[[3,3],0],[[1],35],[[0,2,3],37],
  [[1,0,2,3],58*16+7],[[0],53],[[2,2,2,2],4],[[2],44]
]
cases.forEach(([events,expected],kind)=>assert.equal(study(kind,events),expected,'study '+kind))

const review = w.open_ui()
assert.equal(w.change(review,7,0),1)
assert.equal(w.change(review,7,0),0)
assert.equal(w.change(review,4,0.75),0.75)
assert.equal(w.swatch(0) >>> 0,0xffff4747)
assert.equal(w.swatch(1),w.swatch(0))

const sceneHandle = w.open_ui()
for(let id=1; id<=44; id++){
  for(const level of [0,.65,1]){
    const length=w.fixture(sceneHandle,id,level)
    const tree=Buffer.from(Array.from({length},(_,i)=>w.read_byte(sceneHandle,i))).toString()
    assert.ok(tree.startsWith('RNCSafeAreaProvider'), 'missing root '+id)
    const lines=tree.trimEnd().split('\n')
    assert.ok(lines.length>=4, 'empty scene '+id)
    assert.equal(lines.filter(line=>line==='/').length*2,lines.length)
    if(id===9)assert.ok(tree.includes('RNSVGCircle'))
    if(id===19)assert.equal(lines.filter(line=>line.startsWith('RawText')).length,6)
  }
}
console.log('44 view trees passed at three sample states')
