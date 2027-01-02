'use strict'

const main = document.querySelector('main')
const title = document.querySelector('h1')
const statusLine = document.querySelector('.spoken')
const show = document.querySelector('#show')
const read = document.querySelector('#read')
const reset = document.querySelector('#reset')
const groups = [...document.querySelectorAll('section')].map(section => ({
  product: section.querySelector('h2 span').textContent,
  rocker: section.querySelector('.rocker'),
  options: [...section.querySelectorAll('input')],
  visitor: section.querySelector('.visitor'),
  answer: section.querySelector('.answer')
}))

function selection(group) {
  return group.options.find(input => input.checked)
}

function update(group) {
  const chosen = selection(group)
  group.rocker.dataset.side = chosen === group.options[0] ? 'left' : 'right'
  show.disabled = !groups.every(selection)
  statusLine.textContent = group.product + '. ' + chosen.value + '. ' +
    (show.disabled ? 'One switch left.' : 'Show my call is available.')
}

function displayAnswers(reveal) {
  const compare = reveal && groups.some(selection)
  for (const group of groups) {
    group.rocker.hidden = reveal
    group.answer.hidden = !reveal
    group.visitor.hidden = !compare
    group.visitor.querySelector('span').textContent = selection(group)?.value || 'Not set'
  }
  main.classList.toggle('revealed', reveal)
  document.querySelector('.guide').hidden = reveal
  document.querySelector('.actions').hidden = reveal
  document.querySelector('footer').hidden = !reveal
  reset.hidden = !reveal
}

function reveal() {
  displayAnswers(true)
  title.focus({preventScroll: true})
  statusLine.textContent = 'My call for IRIS was to ask the person. For IRIS Data I let the product decide. The reasons are below each question.'
}

function start() {
  for (const group of groups) {
    for (const input of group.options) input.checked = false
    delete group.rocker.dataset.side
  }
  show.disabled = true
  displayAnswers(false)
}

for (const group of groups) {
  group.rocker.addEventListener('change', () => update(group))
  group.rocker.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const key = event.key
    const forward = key === 'ArrowRight' || key === 'ArrowDown'
    const backward = key === 'ArrowLeft' || key === 'ArrowUp'
    if (!forward && !backward && key !== 'Enter' && key !== ' ') return
    event.preventDefault()
    if (event.repeat) return
    let option = event.target
    if (forward || backward) {
      const current = selection(group)
      const right = current ? current === group.options[0] : forward
      option = group.options[right ? 1 : 0]
    }
    option.focus({preventScroll:true})
    option.click()
  })
}
show.addEventListener('click', reveal)
read.addEventListener('click', reveal)
reset.addEventListener('click', () => {
  start()
  groups[0].options[0].focus({preventScroll:true})
  statusLine.textContent = 'Both switches are clear.'
})
start()
