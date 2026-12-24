(() => {
  const d = document;
  async function put(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
    const t = d.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    d.body.append(t); t.select(); let ok = false; try { ok = d.execCommand('copy'); } catch (_) {} t.remove(); return ok;
  }
  d.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-copy]'); if (!b) return;
    const box = d.getElementById(b.dataset.copy), label = b.querySelector('.tx');
    if (await put(box.textContent)) { b.classList.add('on'); label.textContent = 'Copied'; clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('on'); label.textContent = 'Copy Prompt'; }, 2200); }
    else { const r = d.createRange(); r.selectNodeContents(box); const s = getSelection(); s.removeAllRanges(); s.addRange(r); label.textContent = 'Selected, now press copy'; }
  });
})();
