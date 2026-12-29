// The order is the study_step ABI. Only presentation and sample data live here.
const samples = [
  ['cloze','Cloze','Hide or reveal the four missing phase names.','New|Waxing|Full|Waning'],
  ['hint_ladder','Hint ladder','Reveal clues in order. Which planet is it?','Rocky|Two moons|Red dust|Mars'],
  ['sequence_lock','Sequence lock','Tap the phases in order from new to waning. A mistake restarts the cycle.','New|Waxing|Full|Waning'],
  ['recall_grade','Recall grade','Rate your recall to preview the next review interval.','Again|Hard|Good|Easy'],
  ['certainty','Certainty','Set your confidence before checking an answer. Tap again to clear.','Guess|Unsure|Likely|Sure'],
  ['pair_match','Pair match','Match each planet with its moon. A mismatch clears the pending pair.','Mars|Earth|Phobos|Luna'],
  ['passage_span','Passage span','Select both ends of a quotation in either direction.','The tide|returns|under|a pale moon.'],
  ['line_lens','Line lens','Focus a line while retaining the context on either side.','I    /   Dawn breaks|II   /   The sky clears|III  /   Shadows shorten|IV   /   Noon arrives'],
  ['margin_flag','Margin flag','Tap a line repeatedly to cycle through annotation states.','Orbit shape|Axial tilt|Day length|Surface gravity'],
  ['footnote','Footnote','Open a reference without losing your place.','Orbit|Axis|Phase|Eclipse'],
  ['reading_edge','Reading edge','Mark the last section read. Move back to reopen later sections.','Preface|Methods|Results|Notes'],
  ['compare_pair','Compare pair','Pin two specimens. Release one before replacing it.','Mercury|Venus|Earth|Mars'],
  ['draw_order','Draw order','Choose three different prints. The ribbon records their order.','I|II|III|IV'],
  ['opposite','Opposite','Choose a direction to locate its counterpart.','N|E|S|W'],
  ['orientation','Orientation','Turn individual tiles by 90 degrees to build a pattern.','A|B|C|D'],
  ['layer_peel','Layer peel','Toggle every layer from the selected depth upwards.','Core|Mantle|Crust|Air']
]
const familyOf = k => k<6?'Recall':k<11?'Reading':'Collections'
function mountStudies(w) {
  const host=el('samples')
  const filters=el('families')
  function filter(group){
    for(const button of filters.children) button.setAttribute('aria-pressed',String(button.textContent===group))
    for(const card of host.children) card.hidden=group!=='All' && group!==card.dataset.group
  }
  for(const name of ['All','Recall','Reading','Collections']){
    const button=document.createElement('button')
    button.textContent=name
    button.onclick=()=>filter(name)
    filters.append(button)
  }
  samples.forEach((sample,k)=>host.append(studyCard(w,sample,k)))
  filter("All")
  follow()
  addEventListener("hashchange",follow)
  function follow(){
    const target=document.getElementById(location.hash.slice(1))
    if(target?.parentElement===host){ if(target.hidden)filter("All"); target.scrollIntoView({block:"center"}) }
  }
}
function studyCard(w,[id,title,help,data],k,inline=false){
    const labels=data.split('|')
    const card=document.createElement('article')
    card.dataset.group=familyOf(k)
    if(!inline) card.id=id
    card.innerHTML='<header><a href="#'+id+'">'+title+'</a><button aria-label="Reset '+title+'">Reset</button></header><p>'+help+'</p><div class="slots"></div><output aria-live="polite"></output><a class="method" href="https://github.com/ruiribeiro04/sinewkit/blob/main/'+catalog.find(row=>row[0]===id)[3]+'">sinewkit.'+id+' ↗</a>'
    const slots=card.querySelector('.slots')
    let state=0
    const buttons=labels.map((label,i)=>{
      const b=document.createElement('button')
      const graphic=document.createElement('i')
      graphic.setAttribute('aria-hidden','true')
      if(k>=11 && k<=12) plate(graphic,i)
      b.append(graphic,document.createElement('span'))
      b.onclick=()=>render(w.study_step(k,state,i))
      slots.append(b)
      return b
    })
    function render(next){
      state=next
      const value=state>>>4
      const active=i=>Boolean(state & (1<<i))
      const names=labels.filter((_,i)=>active(i))
      buttons.forEach((b,i)=>{
        const on=active(i)
        b.setAttribute('aria-pressed',String(on))
        b.classList.toggle('focusLine',k===7 && value===i+1)
        const hidden=(k===0||k===1)&&!on
        b.lastChild.textContent=hidden?(k===0?'Blank ':'Clue ')+(i+1):labels[i]
        if(k===14){
          const angle=90*((value>>>(2*i))&3)
          b.firstChild.style.transform='rotate('+angle+'deg)'
          b.setAttribute('aria-label',labels[i]+' '+angle+' degrees')
        }
      })
      let order=[]
      for(let n=value;k===12 && n;n=Math.floor(n/5))order.unshift(labels[n%5-1])
      card.querySelector('output').textContent=[
        value+' / 4 revealed',value===4?'Solved · Mars':value+' / 4 clues',
        value===4?'Unlocked':value+' / 4 in order',value?'Review in '+value+' min':'Awaiting grade',
        value*25+'% confident',value?'Find a match':names.length/2+' / 2 pairs',
        names.join(' ' )||'Select a starting word',value?'Line '+value:'Select a line',
        ['Unmarked','✎ Note','? Question','✓ Resolved'][value],
        ['Select a term','Path around another body','Line of rotation','Visible fraction illuminated','One body blocks light'][value],
        (state?value:4)+' sections left',
        labels.map((name,i)=>active(i)?name+' '+[88,225,365,687][i]+' d':'').filter(Boolean).join(' · ')||'Orbital periods',
        order.join(' → ')||'Choose a print',value?'Opposite · '+labels[value-1]:'Choose a bearing',
        labels.map((_,i)=>90*((value>>>(2*i))&3)+'°').join(' / '),value+' / 4 layers exposed'
      ][k]
    }
    card.querySelector('header button').onclick=()=>render(0)
    render(0)
    return card
}
