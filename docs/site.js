if (/^#(components|motion|button|switch|slider)$/.test(location.hash)) location.replace('components.html'+location.hash)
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
