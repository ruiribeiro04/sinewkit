// Parametric line plates. Draw once in SVG, reuse the geometry across palettes.
function plate(root,kind) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','-160 -160 320 320')
  svg.setAttribute('aria-hidden','true')
  function line(tag,attrs) {
    const item=document.createElementNS(svg.namespaceURI,tag)
    for (const [k,v] of Object.entries(attrs)) item.setAttribute(k,v)
    svg.append(item)
  }
  if (kind===0) {
    for(let i=0;i<45;i++)
      line('rect',{x:-57,y:-103,width:114,height:177,rx:9,transform:'rotate('+(i*3-66)+' 0 62) translate(0 -14)'})
  } else if (kind===1) {
    for(let i=0;i<56;i++)
      line('ellipse',{rx:127,ry:39,transform:'rotate('+(i*2.7-72)+') translate('+((i-28)*1.3)+' 0)'})
  } else if(kind===2) {
    for(let i=0;i<64;i++)
      line('circle',{r:44+i*1.35,cx:35*Math.cos(i*.108),cy:35*Math.sin(i*.108)})
  } else {
    for(let i=0;i<180;i++) {
      const r=i%15===0?119:i%5===0?133:141
      line('path',{d:'M0 '+r+'V149',transform:'rotate('+i*2+')'})
    }
    for(const r of [98,128,154]) line('circle',{r})
    for(let i=0;i<4;i++)line('path',{d:'M0 85V158',transform:'rotate('+i*90+')'})
  }
  root.append(svg)
}
document.querySelectorAll('.engraving').forEach(plate)
document.querySelectorAll('.seal,.dial').forEach(root=>plate(root,3))
const studies=[...document.querySelectorAll('.bench .tabs a')]
const glyphs=[
  'M2 5L19 2L22 18L5 22Z M7 9L15 7',
  'M6 19L1 8L8 5M18 19L23 8L16 5M8 2H16V20H8Z',
  'M11 2L4 5V19L11 22Z M14 4H20V20H14',
  'M12 1V23M1 12H23M12 5A7 7 0 1 1 11.99 5',
  'M4 5H20V18H4Z M8 11H16',
  'M8 6H16A6 6 0 0 1 16 18H8A6 6 0 0 1 8 6M16 9A3 3 0 1 1 15.99 9',
  'M1 8H8M14 8H23M1 16H13M19 16H23M8 5H14V11H8ZM13 13H19V19H13Z'
]
studies.forEach((link,i)=>{
  link.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+glyphs[i]+'"/></svg>')
  const update=()=>{
    if(!link.hasAttribute('aria-current'))return
    document.querySelector('#studyName').textContent=link.textContent
    document.querySelector('#caption').textContent='FIG. 0'+(i+1)+'   /   '+link.textContent.toUpperCase()
  }
  new MutationObserver(update).observe(link,{attributes:true,attributeFilter:['aria-current']})
  update()
})

document.querySelectorAll('.deck i,.plate').forEach((item,i)=>{
  const ornament=document.createElement('span')
  ornament.className='ornament'
  plate(ornament,i%3)
  item.append(ornament)
})
for(const button of document.querySelectorAll('#origins button')){
  button.setAttribute('aria-label',button.textContent)
  button.dataset.count=catalog.filter(row=>button.textContent==='All'||row[1]===button.textContent).length
}
