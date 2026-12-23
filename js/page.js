/* Small things for the whole page: the menu, the experience scale, the keyboard keys and the circuit board. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* Menu. The floating button stays in the corner once the first section has scrolled away */
const menu = $('dialog.menu'), float = $('body>.menu-button'), hero = $('.hero');
$$('.menu-button').forEach(b => b.addEventListener('click', () => menu.showModal()));
menu.addEventListener('click', e => { if (e.target.closest('a,.menu-close')) menu.close(); });
const place = () => float.classList.toggle('away', scrollY < hero.offsetHeight - 76);
addEventListener('scroll', place, {passive: true});
addEventListener('resize', place);
place();

/* Experience: the right edge of the scale is always this month */
const today = new Date();
$('.jobs').style.setProperty('--now', Math.max(46, (today.getFullYear() - 2023) * 12 + today.getMonth() - 1));

/* Keys go down under the pointer, and when the same letter is typed */
const keys = $$('.keys li'), board = $('.skills');
const down = (k, on) => k.classList.toggle('down', on);
board.addEventListener('pointerover', e => keys.forEach(k => down(k, k == e.target)));
board.addEventListener('pointerleave', () => keys.forEach(k => down(k, false)));
board.addEventListener('pointerdown', e => { if (e.pointerType != 'mouse' && keys.includes(e.target)) { down(e.target, true); setTimeout(down, 260, e.target, false); } });
let near = false;
new IntersectionObserver(e => { near = e[0].isIntersecting; }).observe(board);
const typed = on => e => {
  if (!near && on || menu.open || e.ctrlKey || e.metaKey || e.altKey || e.key.length != 1) return;
  keys.forEach(k => { if (k.textContent[0].toLowerCase() == e.key.toLowerCase()) down(k, on); });
};
addEventListener('keydown', typed(true));
addEventListener('keyup', typed(false));
addEventListener('blur', () => keys.forEach(k => down(k, false)));

/* About me: lines run from the chip's legs down to each stop, with 45 degree corners like a circuit board */
const pcb = $('.board'), svg = pcb.querySelector('svg'), chip = pcb.querySelector('.chip'), stops = [...pcb.querySelectorAll('ol h3')];
const COL = ['--pink', '--amber', '--blue', '--red'];
function trace() {
  const b = pcb.getBoundingClientRect(), c = chip.getBoundingClientRect();
  const legs = c.bottom - b.top + 9, left = c.left - b.left, pad = stops[0].getBoundingClientRect().left - b.left - 28;
  let out = '';
  stops.forEach((s, i) => {
    const r = s.getBoundingClientRect(), y = r.top - b.top + parseFloat(getComputedStyle(s).lineHeight) / 2;
    const lane = pad - i * 17, leg = left + 36 + (stops.length - 1 - i) * 28;   // the last stop takes the outermost line, so none cross
    const bend = legs + 14, dx = leg - lane, turn = i ? pad - 9 - lane : 0;
    const d = `M${leg} ${legs}V${bend}L${lane} ${bend + dx}V${i ? y - turn : y - 9}${i ? `L${pad - 9} ${y}` : ''}`;
    const len = bend - legs + Math.abs(dx) * 1.414 + Math.max(0, y - turn - bend - dx) + turn * 1.414;
    out += `<path d="${d}" style="stroke:var(${COL[i]})"/><path class="spark" d="${d}" style="--len:${len.toFixed()};animation-delay:${i * .35}s"/>`
      + `<circle cx="${pad}" cy="${y}" r="9" style="stroke:var(${COL[i]})"/>`;
  });
  svg.innerHTML = out;
}
new ResizeObserver(trace).observe(pcb);
document.fonts.ready.then(trace);
new IntersectionObserver(e => pcb.classList.toggle('live', e[0].isIntersecting)).observe(pcb);
}
