(() => {
  const button = document.getElementById('correct');
  const scene = document.querySelector('.model');
  const label = button.querySelector('span');
  const finding = document.getElementById('finding');
  const turn = document.getElementById('turn');
  const question = turn.textContent;
  const fault = finding.querySelector('.fault');
  const result = finding.querySelector('.result');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coordinates = /-?\d+(?:\.\d+)?/g;
  const shapes = Array.from(scene.querySelectorAll('[data-fixed]'), path => {
    const d = path.getAttribute('d');
    const start = d.match(coordinates).map(Number);
    const end = path.dataset.fixed.match(coordinates).map(Number);
    return { path, d, start, end };
  });
  let fixed = false;
  let position = 0;
  let frame;

  function draw(progress) {
    position = progress;
    for (const { path, d, start, end } of shapes) {
      let i = 0;
      path.setAttribute('d', d.replace(coordinates, () => {
        const value = start[i] + (end[i] - start[i]) * progress;
        i++;
        return value.toFixed(2);
      }));
    }
  }

  function swap() {
    cancelAnimationFrame(frame);
    fixed = !fixed;
    label.textContent = fixed ? 'Show the swap' : 'Fix the swap';
    turn.textContent = fixed ? 'The guide was wrong.' : question;
    fault.hidden = fixed;
    result.hidden = !fixed;
    const from = position;
    const to = fixed ? 1 : 0;
    const start = performance.now();
    function animate(now) {
      const t = motion.matches ? 1 : Math.min(1, Math.max(0, now - start) / 620);
      const eased = t * t * (3 - 2 * t);
      draw(from + (to - from) * eased);
      if (t < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  button.addEventListener('click', swap);
  scene.addEventListener('click', swap);
  result.hidden = true;
  button.setAttribute('aria-controls', 'bands turn finding');
  button.hidden = false;
})();
