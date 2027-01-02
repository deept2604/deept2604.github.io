const panel = document.querySelector('main');
const button = panel.querySelector('button');
const action = button.querySelector('span');
const proposal = document.getElementById('proposal');
const rebuilt = document.getElementById('rebuilt');
const task = document.getElementById('task');

function showRebuild(done) {
  panel.classList.toggle('done', done);
  proposal.hidden = done;
  rebuilt.hidden = !done;
  task.setAttribute('aria-hidden', String(done));
  action.textContent = done ? 'Start again' : 'Cut the work';
}

function toggleView() {
  showRebuild(!proposal.hidden);
}

button.addEventListener('click', toggleView);
panel.querySelector('.art').addEventListener('click', toggleView);
showRebuild(false);
panel.classList.add('ready');
button.hidden = false;
