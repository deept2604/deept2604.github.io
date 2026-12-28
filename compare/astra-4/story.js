'use strict'

const stage = document.querySelector('.stage')
const chapters = [...stage.querySelectorAll('article')]
const rocker = stage.querySelector('.rocker')
const tape = rocker.querySelector('.tape')
const next = stage.querySelector('.advance')
const back = stage.querySelector('.previous')
const lamps = [...stage.querySelectorAll('.lamps i')]
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
let chapter = 0
let press

function showChapter(index) {
  const scene = chapters[index]
  chapter = index
  chapters.forEach((part, i) => {
    part.setAttribute('aria-hidden', String(i !== chapter))
    lamps[i].classList.toggle('lit', i <= chapter)
  })

  stage.classList.toggle('finished', chapter === chapters.length - 1)
  stage.parentElement.classList.toggle('fault-panel', scene.classList.contains('fault'))
  tape.textContent = scene.dataset.tape || ''
  tape.hidden = !scene.dataset.tape
  stage.querySelector('#state').textContent = scene.dataset.state
  next.querySelector('span').textContent = scene.dataset.next
  rocker.setAttribute('aria-label', 'IRIS Chat story. ' + scene.dataset.next)
  if (chapter === 0 && document.activeElement === back) next.focus({ preventScroll: true })
  back.disabled = chapter === 0

  if (!stage.classList.contains('ready') || reduced.matches || !rocker.animate) return
  if (press) press.cancel()
  const tilt = chapter === 0 ? 1 : -1
  press = rocker.animate([
    { transform: 'none' },
    { transform: 'perspective(950px) rotateX(' + 11 * tilt + 'deg) scale(.91)', offset: .32 },
    { transform: 'perspective(950px) rotateX(' + -2.6 * tilt + 'deg) scale(1.014)', offset: .72 },
    { transform: 'none' }
  ], { duration: 380, easing: 'ease-out' })
  scene.animate([{transform:'translateY(5px)'},{transform:'none'}],
    {duration:200,easing:'ease-out'})
}

function advance() {
  showChapter((chapter + 1) % chapters.length)
}

rocker.addEventListener('click', advance)
next.addEventListener('click', advance)
back.addEventListener('click', () => showChapter(Math.max(0, chapter - 1)))
stage.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || !event.target.matches('button')) return
  if (event.key === 'ArrowLeft' && chapter > 0) showChapter(chapter - 1)
  if (event.key === 'ArrowRight' && chapter < chapters.length - 1) showChapter(chapter + 1)
})
showChapter(0)
stage.querySelector('.actions').hidden = false
stage.querySelector('.lamps').hidden = false
rocker.disabled = false
stage.classList.add('ready')

const notes = [...document.querySelectorAll('.notes details')]
const testDetails = document.getElementById('tests')
function followNote() {
  if (location.hash === '#test' || location.hash === '#tests') testDetails.open = true
}
notes.forEach(note => { note.open = false })
followNote()
window.addEventListener('hashchange', followNote)
stage.querySelector('.testing').addEventListener('click', () => { testDetails.open = true })

const consolePanel = document.querySelector('.console')
const dial = consolePanel.querySelector('.dial')
const choices = [...consolePanel.querySelectorAll('.decisions button')]
const panels = choices.map(choice => document.getElementById(choice.getAttribute('aria-controls')))
let selected = 0

function choose(index) {
  selected = index
  choices.forEach((choice, i) => {
    choice.setAttribute('aria-expanded', String(i === index))
    panels[i].hidden = i !== index
  })
  dial.style.setProperty('--angle', (-120 + selected * 80) + 'deg')
  dial.setAttribute('aria-label', 'Next decision. Showing ' + choices[index].firstChild.textContent)
}

function step(direction) {
  choose((selected + direction + choices.length) % choices.length)
}

choices.forEach((choice, i) => {
  choice.addEventListener('click', () => {
    if (i !== selected) {
      choose(i)
    } else {
      panels[i].hidden = !panels[i].hidden
      choice.setAttribute('aria-expanded', String(!panels[i].hidden))
    }
  })
})
dial.addEventListener('click', () => step(1))
consolePanel.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(event.key)) return
  event.preventDefault()
  step(event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1)
  if (event.target !== dial) choices[selected].focus()
})
choose(0)
dial.hidden = false
consolePanel.classList.add('tuned')
