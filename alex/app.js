const dialog = document.querySelector('#detail');
const content = document.querySelector('#dialog-content');
const data = window.siteContent;
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let closeTimer;
let panelTrigger;
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const panels = {
  about: '<span class="label">Hello there</span><h2 id="panel-title">I’m Alex.D.</h2><p>Welcome to my personal space. This is where my story, projects, and interests will live.</p><p>This first draft uses placeholder content. My bio is coming next.</p>',
  one: '<span class="label">Project preview</span><h2 id="panel-title">Something I’m building</h2><p>A spot for a selected project: what it is, why I made it, and a few details from the process.</p><p>Project images, details, and links will be added here.</p>',
  two: '<span class="label">Open notebook</span><h2 id="panel-title">Notes & little experiments</h2><p>A place for ideas, discoveries, and work in progress.</p><p>Real notes and experiments will take the place of this sample content.</p>'
};
function emailRow(label, address, description) {
  return `<div class="email-row"><div class="email-heading"><strong>${label}</strong><span>${description}</span></div>${address ? `<a class="email-address" href="mailto:${encodeURIComponent(address)}">${escapeHTML(address)}</a>` : '<span class="email-pending">Coming soon</span>'}</div>`;
}
function spacePanel(key) {
  if (key === 'mail') return `<span class="panel-symbol" aria-hidden="true">✉</span><span class="label">A conversation starts here</span><h2 id="panel-title">Say hello.</h2><p>For work, or just because.</p><div class="email-list">${emailRow('Work',data.contact.work,'Projects & collaborations')}${emailRow('Personal',data.contact.personal,'Life & everything else')}</div><p class="panel-footnote">Always happy to hear a good idea.</p>`;
  if (key === 'album') return `<span class="label">Life, in little moments</span><h2 id="panel-title">The album.</h2><p>A few things worth remembering.</p>${data.photos.length ? `<div class="photo-grid">${data.photos.map(photo => `<figure><img src="${escapeHTML(photo.src)}" alt="${escapeHTML(photo.alt)}" loading="lazy"><figcaption>${escapeHTML(photo.caption || '')}</figcaption></figure>`).join('')}</div>` : '<div class="empty-album" aria-hidden="true"><span></span><span></span><span></span></div><p class="empty-caption">The first memories are on their way.</p>'}`;
  return `<span class="label">Away from the workday</span><h2 id="panel-title">A quiet notebook.</h2><p>Personal thoughts, passing curiosities, and things with no particular agenda.</p>${data.notes.length ? data.notes.map(note => `<article class="note"><time>${escapeHTML(note.date)}</time><h3>${escapeHTML(note.title)}</h3><p>${escapeHTML(note.body)}</p></article>`).join('') : '<div class="empty-notebook" aria-hidden="true"><span>a thought can start anywhere.</span></div><p class="empty-caption">Nothing written here yet. Come back for a slow read.</p>'}`;
}
function openPanel(key) {
  clearTimeout(closeTimer);
  panelTrigger = document.activeElement;
  dialog.className = `space-panel split-panel ${key}-panel`;
  content.innerHTML = panels[key] || spacePanel(key);
  document.body.classList.add('split-open');
  if (!dialog.open) dialog.show();
  // Animate both first opening and switching cards from the chat.
  if (!motion.matches) {
    dialog.getAnimations().forEach(animation => animation.cancel());
    dialog.animate([{transform:'translateX(100%)',opacity:0},{transform:'translateX(0)',opacity:1}], {duration:520,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  dialog.scrollTop = 0;
  document.querySelectorAll('[data-space], [data-project], #about').forEach(button => button.setAttribute('aria-expanded', String(button === panelTrigger)));
  document.querySelector('.close').focus({preventScroll:true});
}
function closePanel() {
  if (!dialog.open || dialog.classList.contains('is-closing')) return;
  document.body.classList.remove('split-open');
  document.querySelectorAll('[aria-expanded]').forEach(button => button.setAttribute('aria-expanded','false'));
  const finish = () => {
    dialog.close();
    dialog.classList.remove('is-closing');
    panelTrigger?.focus({preventScroll:true});
  };
  if (motion.matches) { finish(); return; }
  dialog.getAnimations().forEach(animation => animation.cancel());
  dialog.classList.add('is-closing');
  dialog.animate([{transform:'translateX(0)',opacity:1},{transform:'translateX(100%)',opacity:0}], {duration:520,easing:'cubic-bezier(.22,1,.36,1)'});
  closeTimer = setTimeout(finish, 510);
}
// Non-modal details keep the left chat available for browsing and switching cards.
document.querySelector('#about').addEventListener('click', () => openPanel('about'));
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => openPanel(button.dataset.project)));
document.querySelectorAll('[data-space]').forEach(button => button.addEventListener('click', () => openPanel(button.dataset.space)));
document.querySelector('.close').addEventListener('click', closePanel);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && dialog.open) { event.preventDefault(); closePanel(); }
});
document.querySelectorAll('.reaction').forEach((button, index) => {
  const emoji = button.textContent;
  button.innerHTML = `<span class="reaction-glyph">${emoji}</span>`;
  button.style.setProperty('--reaction-delay', `${index * .7}s`);
  button.addEventListener('click', () => {
    const active = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', active);
    if (motion.matches) return;
    button.getAnimations().forEach(animation => animation.cancel());
    button.animate([{transform:'scale(1)'},{transform:'scale(1.35) rotate(-14deg)'},{transform:'scale(.9) rotate(8deg)'},{transform:'scale(1)'}],{duration:460,easing:'ease-out'});
    if (active) for(let i=0;i<5;i++) {
      const particle = document.createElement('span');
      particle.className = 'reaction-particle'; particle.textContent = emoji; particle.setAttribute('aria-hidden','true');
      button.parentElement.append(particle);
      const animation = particle.animate([{transform:'translate(0,0) scale(.6)',opacity:1},{transform:`translate(${(i-2)*24}px, ${-45-Math.abs(i-2)*12}px) rotate(${(i-2)*18}deg) scale(.9)`,opacity:0}],{duration:650,easing:'ease-out'});
      animation.onfinish = () => particle.remove();
    }
  });
});
if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if(entry.isIntersecting) { entry.target.classList.add('arrived'); observer.unobserve(entry.target); }
  }), {threshold:.15});
  document.querySelectorAll('main section').forEach(section => observer.observe(section));
}

// Only messages near the viewport's upper edge soften; reading-area text stays sharp.
const scrollMessages = [...document.querySelectorAll('.chat-pane .bubble')];
let blurFrame = 0;
function updateScrollBlur() {
  blurFrame = 0;
  const headerBottom = document.querySelector('.chat-pane header').getBoundingClientRect().bottom;
  const blurZone = Math.min(120, window.innerHeight * .18);
  const values = scrollMessages.map(message => {
    const rect = message.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (headerBottom + blurZone - (rect.top + rect.height / 2)) / blurZone));
    return motion.matches || window.scrollY < 8 ? 0 : progress * 5;
  });
  scrollMessages.forEach((message, index) => message.style.setProperty('--scroll-blur', `${values[index].toFixed(2)}px`));
}
function queueScrollBlur() {
  if (!blurFrame) blurFrame = requestAnimationFrame(updateScrollBlur);
}
window.addEventListener('scroll', queueScrollBlur, {passive:true});
window.addEventListener('resize', queueScrollBlur, {passive:true});
motion.addEventListener('change', queueScrollBlur);
document.fonts.ready.then(queueScrollBlur);
new ResizeObserver(queueScrollBlur).observe(document.querySelector('.chat-pane'));
queueScrollBlur();

// Preserve natural word wrapping and one accessible phrase while animating each letter.
document.querySelectorAll('.job-bounce').forEach(phrase => {
  const text = phrase.textContent;
  phrase.setAttribute('aria-label', text);
  phrase.setAttribute('role', 'img');
  phrase.textContent = '';
  let index = 0;
  text.split(/(\s+)/).forEach(part => {
    if (/^\s+$/.test(part)) { phrase.append(document.createTextNode(part)); return; }
    const word = document.createElement('span');
    word.className = 'bounce-word';
    word.setAttribute('aria-hidden', 'true');
    for (const letter of part) {
      const span = document.createElement('span');
      span.className = 'bounce-letter';
      span.textContent = letter;
      span.style.setProperty('--letter-delay', `${index++ * .045}s`);
      word.append(span);
    }
    phrase.append(word);
  });
});
