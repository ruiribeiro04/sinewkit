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
