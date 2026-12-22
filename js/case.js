/* Case study video: the play button, the chapters, and captions made from the text under "Read the words". */
{
const section = document.querySelector('.case'), film = section.querySelector('.film'), video = film.querySelector('video');
const chapters = [...section.querySelectorAll('.chapters button')];

const play = at => {
  if (!film.classList.contains('on')) video.load();          // picks the wide or tall file again, in case the phone was turned
  film.classList.add('on');
  video.controls = true;
  if (at !== undefined) video.currentTime = at;
  video.play().catch(() => {});
  video.focus({preventScroll: true});
};
section.querySelector('.play').addEventListener('click', () => play());
chapters.forEach(b => b.addEventListener('click', () => {
  play(+b.dataset.at);
  const r = film.getBoundingClientRect();
  if (r.top < 0 || r.bottom > innerHeight) film.scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'});
}));
video.addEventListener('timeupdate', () => {
  const now = chapters.filter(b => +b.dataset.at <= video.currentTime + .3).pop();
  chapters.forEach(b => b == now ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
});

/* Each <span data-t> is one caption: it starts at data-t and lasts until data-e */
const track = video.addTextTrack('captions', 'English', 'en');
section.querySelectorAll('[data-t]').forEach(s => track.addCue(new VTTCue(+s.dataset.t, +s.dataset.e, s.textContent.trim())));
/* On phones people often watch without sound, so captions start switched on there */
track.mode = matchMedia('(max-width:700px)').matches ? 'showing' : 'disabled';

/* The 3D world takes over the window, so the video waits */
document.querySelector('.enter').addEventListener('click', () => video.pause());
}
