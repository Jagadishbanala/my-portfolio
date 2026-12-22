/* My world: "Enter my world" opens world/index.html in a frame that fills the window, like a page of its own.
   Its Exit button, the Esc key and the browser's Back button all return here, to the same spot.
   The frame is removed on the way out, so the 3D world uses nothing while the visitor reads the rest of the site. */
{
const section = document.querySelector('.world'), enter = section.querySelector('.enter');
const sheet = section.querySelector('.sheet'), html = document.documentElement;
const dark = matchMedia('(prefers-color-scheme: dark)');
const theme = () => html.dataset.theme || (dark.matches ? 'dark' : 'light');
let frame = null, spot = 0, marked = false, here = false;

/* The cover picture follows the theme set on the page too, not only the system setting */
const nights = [...section.querySelectorAll('source')].filter(s => s.media.includes('dark')).map(s => [s, s.media]);
const pick = () => nights.forEach(([s, media]) => {
  const set = html.dataset.theme;
  s.media = set ? media.replace(/\(prefers-color-scheme: ?dark\)/, set == 'dark' ? '(min-width:0)' : '(max-width:0)') : media;
});
pick();
new MutationObserver(pick).observe(html, {attributeFilter: ['data-theme']});

/* The page behind the frame can't be reached by keyboard or screen reader while the frame is open */
const behind = on => [...document.body.children].forEach(e => { if (e != frame && !['SCRIPT', 'STYLE'].includes(e.tagName)) e.inert = on; });

const open = () => {
  if (frame) return;
  spot = scrollY;
  frame = document.createElement('iframe');
  frame.className = 'window';
  frame.title = 'My world';
  frame.src = 'world/index.html#' + theme();
  here = false;
  const mine = frame;
  mine.addEventListener('load', () => {
    if (mine != frame) return;
    frame.focus();
    /* Some viewers block frames. The world says when it is there; if it doesn't, the text opens instead */
    setTimeout(() => { if (mine == frame && !here) { leave(); read(); } }, 600);
  });
  document.body.append(frame);
  behind(true);
  html.classList.add('in-world');
  try { history.pushState({world: true}, ''); marked = true; } catch { marked = false; }
};

const close = () => {
  if (!frame) return;
  behind(false);
  frame.remove();
  frame = null;
  html.classList.remove('in-world');
  scrollTo({top: spot, behavior: 'instant'});
  enter.focus({preventScroll: true});
};

/* Leaving with the Exit button also takes back the history step that Back would have used */
const leave = () => {
  close();
  if (marked) { marked = false; history.back(); }
};

const read = () => { sheet.showModal(); sheet.scrollTop = 0; };

enter.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;   /* opening it in a new tab still works */
  e.preventDefault();
  open();
});
section.querySelector('.as-text').addEventListener('click', read);
section.querySelector('.shut').addEventListener('click', () => sheet.close());
addEventListener('popstate', () => { marked = false; close(); });
addEventListener('message', e => {
  if (!frame || e.source != frame.contentWindow || !e.data || e.data.from != 'my-world') return;
  if (e.data.type == 'here') { here = true; return; }
  leave();
  if (e.data.type == 'text') read();
});
}
