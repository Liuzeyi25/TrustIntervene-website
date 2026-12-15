const video = document.querySelector('#demo-video');
const chapterList = document.querySelector('#chapters');
const chapters = [
  { seconds: 0, label: 'Overview' },
  { seconds: 12, label: 'RoleWorld' },
  { seconds: 32, label: 'Recovery' },
  { seconds: 43, label: 'Verification' },
  { seconds: 59, label: 'Robot rollouts' },
  { seconds: 68, label: 'Lab footage' },
];

function playChapter(seconds) {
  video.currentTime = seconds;
  video.play().catch(() => video.focus());
}

document.querySelector('.video-link').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  video.play().catch(() => video.focus({ preventScroll: true }));
});

const chapterButtons = chapters.map(({ seconds, label }) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-controls', video.id);

  const time = document.createElement('span');
  time.className = 'chapter-time';
  const minutes = Math.floor(seconds / 60);
  time.textContent = `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
  button.append(time, ' ', label);
  button.addEventListener('click', () => playChapter(seconds));

  chapterList.append(button);
  return button;
});

const reel = document.querySelector('#rollouts');
const clips = [...reel.querySelectorAll('video')];
const toggle = document.querySelector('.reel-controls button');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let playReel = !motion.matches;
let inView = false;

function syncReel() {
  const playing = inView && !document.hidden && video.paused && playReel;
  toggle.textContent = playing ? 'Pause clips' : 'Play clips';
  toggle.classList.toggle('playing', playing);
  if (!playing) {
    clips.forEach(clip => {
      if (!clip.paused) clip.pause();
    });
    return;
  }
  Promise.all(clips.map(clip => clip.play())).catch(error => {
    if (error.name === 'AbortError') return;
    playReel = false;
    syncReel();
  });
}

toggle.hidden = false;
toggle.addEventListener('click', () => {
  playReel = !toggle.classList.contains('playing');
  if (playReel) {
    video.pause();
    if (!inView) reel.scrollIntoView({ block: 'center' });
  }
  syncReel();
});
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncReel();
}).observe(reel);
motion.addEventListener('change', () => {
  playReel = !motion.matches;
  syncReel();
});
document.addEventListener('visibilitychange', syncReel);
video.addEventListener('play', syncReel);
video.addEventListener('pause', syncReel);

function updateChapter() {
  const active = chapters.findLastIndex(({ seconds }) => seconds <= video.currentTime);
  chapterButtons.forEach((button, index) => {
    if (index === active) {
      button.setAttribute('aria-current', 'true');
    } else {
      button.removeAttribute('aria-current');
    }
  });
}

video.addEventListener('loadedmetadata', () => {
  chapterList.hidden = false;
  updateChapter();
});
video.addEventListener('timeupdate', updateChapter);
if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
  chapterList.hidden = false;
  updateChapter();
}

const copyButton = document.querySelector('#copy-citation');
const citation = document.querySelector('#bibtex');
const copyStatus = document.querySelector('#copy-status');
let resetCopyLabel;

copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  window.clearTimeout(resetCopyLabel);
  try {
    await navigator.clipboard.writeText(`${citation.textContent.trim()}\n`);
    copyButton.textContent = 'Copied';
    copyStatus.textContent = 'BibTeX copied to the clipboard.';
  } catch {
    citation.focus();
    const selectedText = document.createRange();
    selectedText.selectNodeContents(citation);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(selectedText);
    copyButton.textContent = 'Text selected';
    copyStatus.textContent = 'BibTeX selected. Use your system copy shortcut.';
  }

  resetCopyLabel = window.setTimeout(() => {
    copyButton.textContent = 'Copy';
    copyStatus.textContent = '';
  }, 2600);
});
