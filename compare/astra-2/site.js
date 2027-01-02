const get = selector => document.querySelector(selector)
const menu = get('#menu')
const nav = get('#nav')

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('show', open)
}

menu.addEventListener('click', event => {
  const open = !nav.classList.contains('show')
  toggleMenu(open)
  if (open && event.detail === 0) nav.querySelector('a').focus()
})
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('show')) {
    toggleMenu(false)
    menu.focus()
  }
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) toggleMenu(false)
})

const rail = get('.rail')
const cards = Array.from(rail.children)
const prev = get('#prev')
const next = get('#next')
function updateControls() {
  prev.disabled = rail.scrollLeft <= 1
  next.disabled = rail.scrollWidth - rail.clientWidth - rail.scrollLeft <= 1
}
function move(direction) {
  const step = cards[1].offsetLeft - cards[0].offsetLeft
  const offset = (direction > 0 ? Math.floor : Math.ceil)(rail.scrollLeft / step + direction * 0.01)
  const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches
  rail.scrollTo({left: (offset + direction) * step, behavior: animate ? 'smooth' : 'instant'})
}
prev.addEventListener('click', () => move(-1))
next.addEventListener('click', () => move(1))
rail.addEventListener('scroll', updateControls, {passive: true})
new ResizeObserver(updateControls).observe(rail)
updateControls()

// Keep the articles addressable as plain anchors without JavaScript.
const dialog = get('dialog')
const projects = new Map()
for (const article of document.querySelectorAll('.cases article')) {
  projects.set('#' + article.id, article)
  article.remove()
}
const hashes = [...projects.keys()]
const nextCase = get('.next-case')
let openedFromCard = false

function showProject() {
  const article = projects.get(location.hash)
  if (!article) {
    if (dialog.open) dialog.close()
    openedFromCard = false
    return
  }
  const current = hashes.indexOf(location.hash)
  const upcoming = hashes[(current + 1) % hashes.length]
  const content = article.cloneNode(true)
  content.removeAttribute('id')
  dialog.setAttribute('aria-label', content.querySelector('h2').textContent)
  get('.content').replaceChildren(content)
  nextCase.href = upcoming
  nextCase.firstChild.textContent = 'Next · ' + projects.get(upcoming).querySelector('h2').textContent + ' '
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  get('.close').focus({preventScroll: true})
}

const projectLinks = [...cards, get('#role-link'), ...document.querySelectorAll('.choice a')]
projectLinks.forEach(card => card.addEventListener('click', event => {
  if (!(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) openedFromCard = true
}))
nextCase.addEventListener('click', event => {
  event.preventDefault()
  history.replaceState(null, '', nextCase.hash)
  showProject()
})
function dismiss(event) {
  event.preventDefault()
  if (openedFromCard) history.back()
  else {
    history.replaceState(null, '', '#work')
    showProject()
    get('#work').scrollIntoView()
  }
}
get('.close').addEventListener('click', dismiss)
dialog.addEventListener('cancel', dismiss)
dialog.addEventListener('click', event => {
  const box = dialog.getBoundingClientRect()
  if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom)) dismiss(event)
})
window.addEventListener('hashchange', showProject)
showProject()

let feedbackTimer
get('#copy').addEventListener('click', async () => {
  const feedback = get('#feedback')
  const email = get('.links a')
  try {
    await navigator.clipboard.writeText(email.textContent.trim())
    feedback.textContent = 'Email copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(email.firstChild)
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(range)
    feedback.textContent = 'Email selected for copying'
  }
  clearTimeout(feedbackTimer)
  feedbackTimer = setTimeout(() => { feedback.textContent = '' }, 3000)
})

const role = get('#role')
function updateRole() {
  const project = '#' + role.value
  for (const summary of document.querySelectorAll('[data-project]')) {
    summary.hidden = summary.dataset.project !== role.value
  }
  get('#role-link').href = project
  get('#role-link span').textContent = 'Read about ' + projects.get(project).querySelector('h2').textContent
}
role.addEventListener('change', updateRole)
window.addEventListener('pageshow', updateRole)
updateRole()
get('.fit').hidden = false

// Bring a project card fully into view when it is reached by keyboard.
document.querySelectorAll('.card').forEach(card => card.addEventListener('focus', () => {
  if (card.matches(':focus-visible')) card.scrollIntoView({inline: 'start', block: 'nearest'})
}))
