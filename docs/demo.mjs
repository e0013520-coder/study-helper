// The example on the start page: pick an answer and the marker finds the line in the notes.
const sheet = document.getElementById('demo'), verdict = document.getElementById('demo-verdict')
const options = [...sheet.querySelectorAll('button')]
sheet.onclick = e => {
  const picked = e.target.closest('button')
  if (!picked) return
  const right = 'right' in picked.dataset
  for (const o of options) {
    o.setAttribute('aria-pressed', o === picked)
    o.classList.toggle('right', o === picked && right)
    o.classList.toggle('wrong', o === picked && !right)
  }
  sheet.classList.add('found')
  verdict.textContent = right ? 'Correct. Here is the line in the notes' : 'Not quite. The marked line has the answer'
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
