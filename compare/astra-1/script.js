const menuButton = document.querySelector('.menu');
const nav = document.querySelector('nav');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

const clock = document.querySelector('time');
const localTime = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles', timeZoneName: 'short'
});
function showTime() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = localTime.format(now);
}
showTime();
setInterval(showTime, 10000);

const shelf = document.querySelector('.projects');
const projects = Array.from(shelf.children);
const role = document.querySelector('#role');
const focusLine = document.querySelector('#focus');
const selection = document.querySelector('.selection');
const share = document.querySelector('#share');
const focusByRole = {
  pm: 'Product management · How customer interviews, evaluation data and order failures shaped my decisions.',
  tpm: 'Program management · How I kept a 16-country rollout safe as program lead for a 30+ person team.',
  fde: 'Forward deployed engineering · Moving from a client problem to a working deployment and measuring the result.',
  gtm: 'GTM engineering · How I narrowed a customer segment and used behavioral data to find friction.',
  pe: 'Product engineering · How I tracked the quality of AI answers and the success of customer orders.'
};
function orderProjects() {
  const selected = role.value;
  // Keep the IRIS and ServiceHub decisions available for every role.
  const priority = project => Number(project.dataset.roles.split(' ').includes(selected));
  shelf.append(...projects.slice().sort((a, b) => priority(b) - priority(a)));
  selection.hidden = selected === 'all';
  share.hidden = location.protocol === 'file:';
  share.textContent = 'Copy role link';
  focusLine.textContent = selected === 'all' ? '' : 'Matching work first. ' + focusByRole[selected];
  role.style.setProperty('--width', selected === 'all' ? '' : (selected === 'fde' ? '274px' : '212px'));
}
function restoreRole() {
  const value = new URL(location.href).searchParams.get('role');
  role.value = Object.hasOwn(focusByRole, value) ? value : 'all';
  orderProjects();
}
role.addEventListener('change', () => {
  orderProjects();
  if (location.protocol === 'file:') return;
  const url = new URL(location.href);
  if (role.value === 'all') url.searchParams.delete('role');
  else url.searchParams.set('role', role.value);
  history.replaceState(null, '', url);
});
window.addEventListener('pageshow', restoreRole);
window.addEventListener('popstate', restoreRole);
share.addEventListener('click', async () => {
  const url = new URL(location.href);
  url.hash = 'projects';
  try {
    await navigator.clipboard.writeText(url.href);
    share.textContent = 'Link copied';
    setTimeout(() => { share.textContent = 'Copy role link'; }, 1800);
  } catch {
    window.prompt('Copy the link for this role', url.href);
  }
});

const cat = document.querySelector('.cat');
cat.addEventListener('click', () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  cat.querySelector('svg').animate([
    { opacity: 1, transform: 'translateY(0)' },
    { opacity: 1, offset: .65 },
    { opacity: 0, transform: reduce ? 'none' : 'translateY(-24px)' }
  ], 1100);
});

const dialog = document.querySelector('dialog');
const details = dialog.querySelector('.details');
for (const project of projects) {
  const heading = project.querySelector('h3');
  const trigger = document.createElement('button');
  trigger.append(...heading.childNodes);
  heading.append(trigger);
  const story = project.querySelector('.case-text');
  story.remove();
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', () => {
    details.querySelector('.mono').textContent = project.querySelector('.mono').textContent;
    details.querySelector('#project-title').textContent = trigger.textContent.trim();
    details.querySelector('.case-body').replaceChildren(story);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

// A small original electric-piano loop. The audio context starts only on a click.
const sound = document.querySelector('#sound');
const soundLabel = document.querySelector('#sound-label');
let audio, timer, beat = 0, nextBeat = 0;
const chords = [[50,57,61,66], [45,52,59,61], [47,54,57,62], [43,50,57,59]];
const tune = [73,76,78,81, 76,73,71,69, 71,74,78,76, 74,71,69,66];
function note(pitch, at, level, duration) {
  const wave = audio.createOscillator();
  const gain = audio.createGain();
  wave.frequency.value = 440 * Math.pow(2, (pitch - 69) / 12);
  wave.connect(gain).connect(audio.destination);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + .035);
  gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
  wave.start(at);
  wave.stop(at + duration);
}
function schedule() {
  if (nextBeat < audio.currentTime) nextBeat = audio.currentTime + .05;
  while (nextBeat < audio.currentTime + .25) {
    const chord = Math.floor(beat / 8);
    if (beat % 8 === 0) {
      chords[chord].forEach((pitch, i) => note(pitch, nextBeat + i * .045, .035, 3.8));
      note(chords[chord][0] - 12, nextBeat, .055, 3);
    }
    if ([1, 3, 4, 7].includes(beat % 8)) {
      note(tune[Math.floor(beat / 2)], nextBeat, .033, 1.8);
    }
    beat = (beat + 1) % 32;
    nextBeat += .43;
  }
}
sound.addEventListener('click', async () => {
  sound.disabled = true;
  try {
    if (!audio) audio = new AudioContext();
    if (sound.getAttribute('aria-pressed') === 'true') {
      clearInterval(timer);
      await audio.suspend();
      sound.setAttribute('aria-pressed', 'false');
      soundLabel.textContent = 'Sound off';
    } else {
      await audio.resume();
      schedule();
      timer = setInterval(schedule, 100);
      sound.setAttribute('aria-pressed', 'true');
      soundLabel.textContent = 'Sound on';
    }
  } catch {
    sound.hidden = true;
  } finally {
    sound.disabled = false;
  }
});
