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
(() => {
  for (const el of document.querySelectorAll('[data-ba]')) {
    const inp = el.querySelector('input'); let on = false, moved = false, x0 = 0, raf = 0, touched = false;
    const set = v => { v = Math.max(0, Math.min(100, v)); el.style.setProperty('--p', v + '%'); inp.value = v; };
    const at = ev => { const r = el.getBoundingClientRect(); set((ev.clientX - r.left) / r.width * 100); };
    const stop = () => { touched = true; cancelAnimationFrame(raf); };
    el.addEventListener('pointerdown', ev => { if (ev.button) return; stop(); on = true; moved = false; x0 = ev.clientX; try { el.setPointerCapture(ev.pointerId); } catch (_) {} if (ev.pointerType === 'mouse') { ev.preventDefault(); at(ev); } });
    el.addEventListener('pointermove', ev => { if (!on) return; if (!moved && Math.abs(ev.clientX - x0) < 3) return; moved = true; at(ev); });
    el.addEventListener('pointerup', ev => { if (on && !moved) at(ev); on = false; });
    el.addEventListener('pointercancel', () => { on = false; });
    inp.addEventListener('input', () => { stop(); set(+inp.value); });
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) continue;
    const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); if (touched) return;
      const t0 = performance.now() + 500, step = t => { const k = Math.max(0, Math.min(1, (t - t0) / 2200)); if (touched) return; set(50 + 16 * Math.sin(k * 2 * Math.PI) * (1 - k * .35)); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step); }, { threshold: .7 });
    io.observe(el);
  }
})();
