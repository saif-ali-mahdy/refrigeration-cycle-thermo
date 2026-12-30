// Edit mode. Open the page with ?edit, click any text, change it, then press Download.
// The downloaded index.html replaces the old one in the GitHub project.
(async () => {
  const PICK = 'main h1,main h2,main h3,main h4,main p,main li,main dt,main dd,main figcaption,footer p';
  const ok = (e) => !e.closest('svg,math,.hand') && !e.querySelector('p,math,svg,button,output,h3,dt,figcaption,img,.hand') && !['say', 'psay'].includes(e.className);
  const list = (d) => [...d.querySelectorAll(PICK)].filter(ok);
  const source = await (await fetch('index.html', { cache: 'no-store' })).text();
  const file = new DOMParser().parseFromString(source, 'text/html');
  const here = list(document), there = list(file);
  const bar = document.createElement('div');
  bar.className = 'editbar';
  document.body.append(bar);
  if (here.length !== there.length) { bar.textContent = 'Edit mode could not match the page. Reload it and try again.'; return; }
  document.body.classList.add('editing');
  here.forEach((e) => { e.contentEditable = 'true'; });
  document.addEventListener('click', (e) => { if (e.target.closest('[contenteditable] a')) e.preventDefault(); });
  document.addEventListener('paste', (e) => { if (e.target.closest('[contenteditable]')) { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.closest('[contenteditable]')) e.preventDefault(); });
  const before = here.map((e) => e.innerHTML);
  bar.innerHTML = '<span>Click any text to change it.</span><button type="button">Download index.html</button>';
  let saved = true;
  document.addEventListener('input', (e) => { if (e.target.closest('[contenteditable]')) saved = false; });
  addEventListener('beforeunload', (e) => { if (!saved) e.preventDefault(); });
  bar.querySelector('button').addEventListener('click', () => {
    here.forEach((e, i) => { if (e.innerHTML !== before[i]) there[i].innerHTML = e.innerHTML; });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['<!doctype html>\n' + file.documentElement.outerHTML + '\n'], { type: 'text/html' }));
    a.download = 'index.html'; a.click(); saved = true;
    bar.querySelector('span').textContent = 'Downloaded. Now upload it to your GitHub project.';
  });
})();
