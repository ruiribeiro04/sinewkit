function applyLook(value) {
  document.documentElement.dataset.look = value
}
try { applyLook(localStorage.getItem('sk-look') || 'ink') } catch { applyLook('ink') }
addEventListener('DOMContentLoaded', () => {
  const selector = document.querySelector('#look')
  selector.value = document.documentElement.dataset.look
  selector.onchange = () => {
    applyLook(selector.value)
    try { localStorage.setItem('sk-look',selector.value) } catch {}
  }
})
