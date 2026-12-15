const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeColor = document.getElementById('themeColorMeta');

function syncTheme() {
  themeToggle.setAttribute('aria-pressed', root.dataset.theme === 'dark');
  themeColor.content = getComputedStyle(root).getPropertyValue('--paper').trim();
}

syncTheme();
themeToggle.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  syncTheme();
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

document.getElementById('year').textContent = new Date().getFullYear();
const clock = document.getElementById('nairobiClock');
const time = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Nairobi', hour: '2-digit', minute: '2-digit'
});
function showTime() {
  clock.textContent = time.format(new Date()) + ' EAT';
}
showTime();
setInterval(showTime, 15000);

const menu = document.getElementById('navigation');
const hamburger = document.getElementById('hamburger');
function setMenu(open) {
  hamburger.setAttribute('aria-expanded', open);
  menu.classList.toggle('open', open);
}
hamburger.addEventListener('click', () => {
  const open = !menu.classList.contains('open');
  setMenu(open);
  if (open) menu.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!hamburger.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.site-header')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    hamburger.focus();
  }
});
matchMedia('(max-width: 53rem)').addEventListener('change', () => setMenu(false));

// Account for the sticky header and short sections near the end of the page.
const sections = [...document.querySelectorAll('main section')];
const links = [...menu.querySelectorAll('a')];
const header = document.querySelector('.site-header');
let current;
function highlightSection() {
  const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
  const line = header.offsetHeight + window.innerHeight * 0.15;
  const section = atEnd ? sections.at(-1) : sections.findLast(item => item.getBoundingClientRect().top <= line);
  if (current === section) return;
  current = section;
  for (const link of links) {
    if (link.hash === '#' + section?.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
new ResizeObserver(highlightSection).observe(document.body);
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);

const toast = document.getElementById('toast');
const email = document.getElementById('emailAddress');
const showEmailButton = document.getElementById('showEmail');
const copyEmailButton = document.getElementById('copyEmail');

// Keep the address out of the initial markup. This only deters basic scrapers.
function contactAddress() {
  return atob('c2dhdGhhcmlraWhAZ21haWwuY29t');
}
function showEmail() {
  const address = contactAddress();
  email.textContent = address;
  email.href = 'mailto:' + address;
  showEmailButton.hidden = true;
  email.hidden = false;
  copyEmailButton.hidden = false;
  email.focus();
}
showEmailButton.hidden = false;
showEmailButton.addEventListener('click', showEmail);

let timer;
async function copyEmail() {
  try {
    await navigator.clipboard.writeText(contactAddress());
    toast.textContent = 'Email copied';
  } catch {
    showEmail();
    window.getSelection()?.selectAllChildren(email);
    toast.textContent = 'Email selected. Use Copy to save it.';
  }
  clearTimeout(timer);
  timer = setTimeout(() => { toast.textContent = ''; }, 2200);
}
copyEmailButton.addEventListener('click', copyEmail);

// Use the same destinations for the command palette and visible page links.
const palette = document.getElementById('palette');
const search = palette.querySelector('input');
const options = palette.querySelector('.options');
const shortcuts = [
  ...sections.slice(1).map(section => ({
    label: section.querySelector('h2').textContent,
    keywords: section.id,
    run: () => { location.hash = section.id; }
  })),
  { label: 'Copy email', run: copyEmail },
  { label: 'GitHub', run: () => document.querySelector('.social a:first-child').click() },
  { label: 'LinkedIn', run: () => document.querySelector('.social a:last-child').click() },
  { label: 'Blog on Hashnode', run: () => document.getElementById('hashnode').click() },
  { label: 'Download CV', keywords: 'resume résumé', run: () => document.querySelector('#experience a[download]').click() },
  { label: 'Toggle light/dark theme', run: () => themeToggle.click() },
  { label: 'Back to top', run: () => { location.hash = 'home'; } }
];

function renderShortcuts() {
  options.replaceChildren();
  const query = search.value.toLowerCase().trim();
  for (const action of shortcuts) {
    if (!(action.label.toLowerCase() + ' ' + (action.keywords || '')).includes(query)) continue;
    const button = document.createElement('button');
    button.textContent = action.label;
    button.addEventListener('click', () => {
      palette.close();
      action.run();
    });
    options.append(button);
  }
  if (!options.childElementCount) {
    const empty = document.createElement('p');
    empty.textContent = 'No matching links';
    options.append(empty);
  }
}
function openPalette() {
  setMenu(false);
  search.value = '';
  renderShortcuts();
  palette.showModal();
}
if (/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelector('kbd').textContent = '⌘ K';
document.getElementById('commands').addEventListener('click', openPalette);
palette.querySelector('.icon-button').addEventListener('click', () => palette.close());
palette.addEventListener('click', event => {
  if (event.target === palette) palette.close();
});
search.addEventListener('input', renderShortcuts);
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (palette.open) palette.close();
    else openPalette();
    return;
  }
  if (!palette.open) return;
  if (event.target === search && event.key === 'Enter') options.querySelector('button')?.click();
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const items = [search, ...options.querySelectorAll('button')];
    const next = items.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1);
    items.at(next % items.length).focus();
  }
});
