const state = { chapters: [], current: 0 };
const $ = (id) => document.getElementById(id);

function renderChapter(index) {
  if (!state.chapters.length) return;
  state.current = Math.max(0, Math.min(index, state.chapters.length - 1));
  const chapter = state.chapters[state.current];
  $('chapterNumber').textContent = `CHAPTER ${String(chapter.number).padStart(2, '0')}`;
  $('chapterTitle').textContent = chapter.title;
  $('readingProgress').textContent = `${state.current + 1} / ${state.chapters.length}`;
  $('chapterPosition').textContent = `${String(state.current + 1).padStart(2, '0')} — ${String(state.chapters.length).padStart(2, '0')}`;
  $('progressBar').style.width = `${((state.current + 1) / state.chapters.length) * 100}%`;
  $('chapterText').replaceChildren();
  chapter.paragraphs.forEach((paragraph) => {
    const p = document.createElement('p');
    p.textContent = paragraph;
    if (paragraph.length < 60 && !/[.!?]$/.test(paragraph) && /^[A-Z]/.test(paragraph)) {
      p.classList.add('section-heading');
    }
    $('chapterText').appendChild(p);
  });
  document.querySelectorAll('.chapter-link').forEach((button, i) => {
    button.classList.toggle('active', i === state.current);
    button.setAttribute('aria-current', i === state.current ? 'page' : 'false');
  });
  $('previousChapter').disabled = state.current === 0;
  $('previousChapter').style.opacity = state.current === 0 ? '.4' : '1';
  $('nextChapter').textContent = state.current === state.chapters.length - 1 ? 'Back to beginning ↺' : 'Next chapter →';
}

function buildContents() {
  const list = $('chapterList');
  state.chapters.forEach((chapter, index) => {
    const button = document.createElement('button');
    button.className = 'chapter-link';
    button.type = 'button';
    const number = document.createElement('span');
    number.textContent = String(chapter.number).padStart(2, '0');
    const title = document.createElement('strong');
    title.textContent = chapter.title;
    button.append(number, title);
    button.addEventListener('click', () => {
      renderChapter(index);
      if (window.innerWidth < 800) $('reader').scrollIntoView({ behavior: 'smooth' });
    });
    list.appendChild(button);
  });
  $('chapterCount').textContent = `${state.chapters.length} chapters · Complete`;
}

async function init() {
  try {
    const response = await fetch('./chapters.json');
    if (!response.ok) throw new Error('Could not load chapters');
    state.chapters = await response.json();
    buildContents();
    renderChapter(0);
  } catch (error) {
    $('chapterTitle').textContent = 'The story could not be loaded';
    $('chapterText').textContent = 'Please make sure the entire book folder has been uploaded to your GitHub repository.';
  }
}
$('previousChapter').addEventListener('click', () => renderChapter(state.current - 1));
$('nextChapter').addEventListener('click', () => renderChapter(state.current === state.chapters.length - 1 ? 0 : state.current + 1));
$('startReading').addEventListener('click', () => $('reader').scrollIntoView({ behavior: 'smooth' }));
$('themeToggle').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  $('themeToggle').textContent = document.body.classList.contains('dark') ? '☀' : '☾';
});
init();
