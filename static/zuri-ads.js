/* First-party sponsored cards. No audience tracking or ad-network calls. */
(() => {
  async function renderHomeAd() {
    const slot = document.getElementById('zf-home-ad');
    if (!slot || location.pathname !== '/') return;
    slot.replaceChildren();
    slot.hidden = true;
    try {
      const response = await fetch('/api/ads/home_top', { credentials: 'same-origin' });
      if (!response.ok) return;
      const payload = await response.json();
      const ad = payload.ad;
      if (!ad || !ad.url) return;
      const link = document.createElement('a');
      link.href = ad.url;
      link.target = '_blank';
      link.rel = 'sponsored noopener noreferrer';
      link.style.cssText = 'display:flex;gap:14px;align-items:center;background:#17171f;border:1px solid #39313c;border-radius:12px;padding:12px';
      if (ad.image) {
        const image = document.createElement('img');
        image.src = ad.image;
        image.alt = '';
        image.loading = 'lazy';
        image.style.cssText = 'width:110px;height:65px;object-fit:cover;border-radius:8px';
        link.appendChild(image);
      }
      const label = document.createElement('b');
      label.textContent = (ad.label || 'Sponsored') + ' · ' + (ad.name || 'Partner');
      link.appendChild(label);
      slot.appendChild(link);
      slot.hidden = false;
    } catch (_) { /* Ads are optional; the catalogue remains usable. */ }
  }
  renderHomeAd();
  window.addEventListener('zuriflix:page-ready', renderHomeAd);
})();
