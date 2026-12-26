// The example on the start page: one line is wrong, tap it.
const sheet = document.getElementById('demo'), verdict = document.getElementById('demo-verdict')
sheet.onchange = ({ target }) => {
  if (!('wrong' in target.dataset)) {
    target.checked = false
    verdict.textContent = 'This line is right. Try another one'
    return
  }
  const fix = document.createElement('ins')
  fix.textContent = 'Mitochondria produce energy.'
  target.parentElement.classList.add('found')
  target.parentElement.append(' ', fix)
  for (const input of sheet.querySelectorAll('input')) input.disabled = true
  verdict.textContent = 'You caught it. With your notes, AI hides up to 5'
}

// Hosts the card box figure; the section under the pointer is marked in the list next to it.
const stage = document.getElementById('box'), days = [...document.querySelectorAll('.days li')]
window.hairline = figure => {
  HL.inject(document)
  stage.dataset.hairline = figure.name
  stage.setAttribute('aria-label', figure.means)
  const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage)
  const read = { set textContent(text) { days.forEach(li => li.classList.toggle('on', text === `day ${li.dataset.day}`)) } }
  figure.mount({ stage, svg, read }, figure.range[1])
}
await import('./figure/card-box.js')
