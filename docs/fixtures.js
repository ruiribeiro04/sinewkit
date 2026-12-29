// IDs match scene() in web/fixtures.blood. Related methods share a composition.
const scenes = [
  '', 'Palette panel choice','icon','icon_button','push_button','fold','list_row','list_row_with',
  'progress','progress_ring','spinner','color_picker','field','date_picker','time_wheel','length_wheel',
  'segments','tabs','stack screen','grid','list window','feed learn','list_with_header window_lead',
  'scroll scroll_with open_scroll open_content','strip','rich span raw','lines','row space rtl is_rtl',
  'col card divider chip text','image','art','circle','rect','line','path','svg svg_begin svg_group svg_group_begin',
  'swipe_row','sort_list sort_list_with sort_handle','refresh','on_press on_long_press pressable role selected label',
  'theme colors accent accent_for ink inked paper corner letters gap','button','switch','slider','small_icon'
]
const sceneIds = new Map(scenes.flatMap((names,i)=>names.split(' ').map(key=>[key,i])))
const argb = s => {
  const x = Number(s.slice(1))
  return 'rgba('+[x>>16&255,x>>8&255,x&255,(x>>>24)/255].join(',')+')'
}
const vectorTags={RNSVGSvgView:'svg',RNSVGGroup:'g',RNSVGCircle:'circle',RNSVGRect:'rect',RNSVGLine:'line',RNSVGPath:'path'}
function mirrorNode(type,p) {
  const vector=vectorTags[type]
  const e=vector?document.createElementNS('http://www.w3.org/2000/svg',vector):document.createElement(type==='Image'?'img':'div')
  const s=e.style
  if(vector){
    if(vector==='svg'){
      e.setAttribute('viewBox',[p.minX,p.minY,p.vbWidth,p.vbHeight].join(' '))
      e.setAttribute('fill','none')
    }
    for(const name of ['width','height','cx','cy','r','x','y','rx','ry','x1','x2','y1','y2','d','fill','stroke','strokeWidth']){
      const value=p[name]
      if(value)e.setAttribute(name==='strokeWidth'?'stroke-width':name,value.startsWith('#')?argb(value):value)
    }
  } else {
    e.dataset.view=type
    if(type==='Image'){e.src='media/hand.webp';e.alt='';s.objectFit='contain';s.background='#181818'}
    if(type==='RawText'||type==='TextInput')e.textContent=p.text
    if(type==='DatePicker')e.textContent=p.value.slice(0,10)
    if(type==='LengthWheel')e.textContent=Number(p.value)+' min'
    if(type==='TimeWheel')e.textContent=String(Math.floor(p.value/60)).padStart(2,'0')+':'+String(p.value%60).padStart(2,'0')
    if(type==='Switch'){e.textContent=p.value==='true'?'● On':'○ Off';s.background=p.value==='true'?argb(p.onTintColor):'#ddd'}
    if(type==='Slider'){
      const bar=document.createElement('progress')
      bar.value=Number(p.value)
      if(p.tintColor)bar.style.accentColor=argb(p.tintColor)
      e.append(bar)
    }
    for(const name of ['backgroundColor','borderColor','color'])if(p[name])s[name]=argb(p[name])
    for(const name of ['flexDirection','flex','alignItems','alignSelf','justifyContent','fontWeight','fontStyle','overflow'])if(p[name])s[name]=p[name]
    if(p.numberOfLines){s.display='-webkit-box';s.webkitLineClamp=p.numberOfLines;s.webkitBoxOrient='vertical';s.overflow='hidden'}
  }
  for(const name of ['width','height','minHeight','padding','gap','borderRadius','fontSize','left','top','bottom','right']){
    if(p[name]&&type!=='RNCSafeAreaProvider')s[name]=p[name].endsWith('%')?p[name]:p[name]+'px'
  }
  if(p.paddingHorizontal)s.paddingInline=p.paddingHorizontal+'px'
  if(p.paddingVertical)s.paddingBlock=p.paddingVertical+'px'
  if(p.position==='absolute')s.position='absolute'
  if(p.hidden==='true')s.display='none'
  return e
}
let mirrorHandle
function nativeScene(w,id,x){
  mirrorHandle ??= w.open_ui()
  const n=w.fixture(mirrorHandle,id,x)
  const bytes=new Uint8Array(n)
  for(let i=0;i<n;i++)bytes[i]=w.read_byte(mirrorHandle,i)
  const host=document.createElement('div')
  let parent=host
  for(const line of new TextDecoder().decode(bytes).trimEnd().split('\n')){
    if(line==='/'){parent=parent.parentNode;continue}
    const [type,...fields]=line.split('\t')
    const props=Object.fromEntries(fields.map(pair=>{const i=pair.indexOf('=');return [pair.slice(0,i),pair.slice(i+1)]}))
    const child=mirrorNode(type,props)
    parent.append(child)
    parent=child
  }
  const root=host.firstChild
  root.dataset.scene=id
  if(id===19)root.style.zoom=Math.min(1,Math.max(.35,(document.documentElement.clientWidth-110)/400))
  if(id===27)root.dir=x>=.5?'rtl':'ltr'
  return root
}
function poseScene(w,key,x){
  const host=node('div','')
  host.className='poses'
  for(const slot of key==='fan'?[-1,-.5,0,.5,1]:[0]){
    const card=node('div','SK / 01')
    const value=i=>w.sample(key==='fan'?0:key==='inspect'?2:1,key==='fan'?slot:key==='inspect'?2*x-1:x,key==='fan'?x*40:0,0,i)
    if(key==='fan')card.style.transform='translate('+value(0)*x*.62+'px,'+value(1)+'px) rotate('+value(2)+'deg)'
    else if(key==='tilt')card.style.transform='rotateX('+w.angle(x*2-1,1-x,0,0)+'deg) rotateY('+w.angle(x*2-1,1-x,0,1)+'deg)'
    else if(key==='inspect')card.style.backgroundImage='radial-gradient(circle at '+value(5)*100+'% 50%,white,transparent 55%),url(media/hand.webp)'
    else {card.style.transform='rotateY('+value(4)+'deg)';if(value(7))card.textContent='II'}
    host.append(card)
  }
  return host
}
function attachFixture(entry,key,w){
  const id=sceneIds.get(key)
  const study=samples.findIndex(row=>row[0]===key)
  const k=study>=0?study:['Study','StudyKind','advance','study_view'].includes(key)?0:-1
  const pose=key==='Face'?'flip':key
  if(!id&&k<0&&!['tilt','fan','flip','inspect'].includes(pose))return
  entry.dataset.live=''
  entry.addEventListener('toggle',()=>{
    if(!entry.open||entry.querySelector('.spec'))return
    const box=node('div','')
    box.className='spec'
    entry.querySelector('code').after(box)
    box.append(node('small','BLOOD / WASM   ·   '+(id?'VIEW TREE':k>=0?'STUDY':'POSE')))
    if(id&&scenes[id].includes(' ')) box.append(node('small','Shared example · '+scenes[id].split(' ')[0]))
    if(k>=0){box.append(studyCard(w,samples[k],k,true));return}
    const stage=node('div','')
    stage.className='sheet-preview'
    const label=node('label',id===11?'Hue':id===8||id===9?'Progress':id?'Sample state':'Position')
    const range=document.createElement('input')
    range.type='range'
    range.value=pose==='flip'?25:65
    const output=node('output','')
    function draw(){
      const x=Number(range.value)/100
      stage.replaceChildren(id?nativeScene(w,id,x):poseScene(w,pose,x))
      output.textContent=range.value+'%'
    }
    range.oninput=draw
    label.append(range,output)
    box.append(stage,label)
    draw()
  })
}
