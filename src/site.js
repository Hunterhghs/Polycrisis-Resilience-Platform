// Track AI referrals, PDF downloads, browser opens, and Zenodo DOI clicks in GA4.
(function () {
  const aiMap = [
    ['chatgpt.com', 'chatgpt'],
    ['chat.openai.com', 'chatgpt'],
    ['claude.ai', 'claude'],
    ['perplexity.ai', 'perplexity'],
    ['gemini.google.com', 'gemini'],
    ['copilot.microsoft.com', 'copilot'],
    ['grok.com', 'grok'],
    ['you.com', 'you'],
    ['phind.com', 'phind'],
  ];
  try {
    const ref = document.referrer || '';
    if (ref && typeof window.gtag === 'function') {
      const host = new URL(ref).hostname.toLowerCase();
      const match = aiMap.find(([domain]) => host === domain || host.endsWith('.' + domain));
      if (match) {
        window.gtag('event', 'ai_referral', {
          ai_source: match[1],
          portal: location.hostname,
          referrer_host: host,
          page_path: location.pathname,
        });
      }
    }
  } catch {}
})();

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href]');
  if (!link || typeof window.gtag !== 'function') return;
  const rawHref = link.getAttribute('href') || '';
  const isPdf = /\.pdf(\?|$)/i.test(rawHref) || rawHref.includes('/files/');
  const isDoi = /doi\.org\/10\.5281\/zenodo\./i.test(rawHref);
  if (!isPdf && !isDoi) return;

  const eventName = isDoi ? 'doi_click' : (link.hasAttribute('download') ? 'pdf_download' : 'pdf_open');
  const slugMatch = location.pathname.match(/^\/reports\/([^/]+)\/?/);
  const reportSlug = slugMatch ? slugMatch[1] : location.pathname;
  const cleanUrl = rawHref.split('?')[0];
  const fileName = cleanUrl.split('/').filter(Boolean).pop() || '';

  window.gtag('event', eventName, {
    portal: location.hostname,
    report_slug: reportSlug,
    file_name: fileName,
    link_url: link.href,
    page_path: location.pathname,
  });
});

// Copy-to-clipboard for citation boxes.
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-copy]');
  if (!btn) return;
  const src = document.querySelector(btn.dataset.copy);
  if (!src) return;
  const label = btn.querySelector('span');
  try {
    await navigator.clipboard.writeText(src.textContent.trim());
    if (label) label.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(src);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    if (label) label.textContent = 'Selected';
  }
  setTimeout(() => label && (label.textContent = 'Copy'), 1800);
});
