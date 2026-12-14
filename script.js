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

document.querySelectorAll('.clip-card[data-start]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (location.hash === '#demo') {
      video.closest('.demo').scrollIntoView();
    } else {
      location.hash = 'demo';
    }
    video.focus({ preventScroll: true });
    playChapter(Number(link.dataset.start));
  });
});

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
