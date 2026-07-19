export function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

export function uid(prefix = 'id') {
  return `${prefix}_${crypto.randomUUID()}`;
}

export function formatTime(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60).toString().padStart(2, '0');
  const seconds = (total % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function downloadText(content: string, filename: string, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(href);
}

export function safeFilename(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'resume';
}

export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

type PrintableResumeTemplate =
  | 'research_compact'
  | 'modern_classic'
  | 'minimal_ats'
  | 'cascade_teal'
  | 'sterling_finance'
  | 'folio_academic';

export function printResume(markdown: string, title: string, template: PrintableResumeTemplate = 'research_compact') {
  const popup = window.open('', '_blank');
  if (!popup) return false;
  popup.opener = null;
  const lines = markdown.split('\n');
  const html = lines.map((line) => {
    const inline = (value: string) => escapeHtml(value).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const value = inline(line);
    if (line.startsWith('### ')) return `<h3>${inline(line.slice(4))}</h3>`;
    if (line.startsWith('## ')) return `<h2>${inline(line.slice(3))}</h2>`;
    if (line.startsWith('# ')) return `<h1>${inline(line.slice(2))}</h1>`;
    if (/^[-*] /.test(line)) return `<li>${inline(line.slice(2))}</li>`;
    if (!line.trim()) return '<div class="spacer"></div>';
    return `<p>${value}</p>`;
  }).join('');
  const templateCss = {
    research_compact: 'body{font-family:Georgia,serif;font-size:9.8pt;line-height:1.32}h1{text-align:center;text-transform:uppercase;font-size:21pt}h1+.spacer+p{text-align:center}h2{font-family:Georgia,serif;font-size:11.5pt;letter-spacing:.08em;margin-top:11px}',
    modern_classic: 'body{font-family:Arial,sans-serif;font-size:10.2pt;line-height:1.46}h1{font-size:23pt}h2{color:#174c3c;border-color:#174c3c;font-size:11.5pt;margin-top:17px}',
    minimal_ats: 'body{font-family:Arial,sans-serif;font-size:10pt;line-height:1.42}h1{font-size:21pt}h2{font-size:10.5pt;margin-top:14px}',
    cascade_teal: 'body{font-family:Georgia,serif;font-size:10pt;line-height:1.4}h1{color:#1f6f6b;font-size:25pt}h2{color:#1f6f6b;border-color:#1f6f6b;border-width:2px;font-size:11.5pt;margin-top:13px}',
    sterling_finance: 'body{font-family:Georgia,serif;font-size:9.6pt;line-height:1.28}h1{text-align:center;text-transform:uppercase;font-size:21pt}h1+.spacer+p{text-align:center}h2{font-size:10.5pt;margin-top:9px}',
    folio_academic: 'body{font-family:Georgia,serif;font-size:10pt;line-height:1.4}h1{color:#6e1f2e;font-size:25pt}h2{color:#6e1f2e;border-color:#6e1f2e;text-transform:none;letter-spacing:.02em;font-size:12pt;margin-top:14px}',
  }[template];
  popup.document.write(`<!doctype html><html><head><title>${escapeHtml(title)}</title><style>
    @page{size:A4;margin:14mm}*{box-sizing:border-box}body{color:#111;margin:0}h1{margin:0 0 4px;letter-spacing:-.03em}h2{text-transform:uppercase;letter-spacing:.12em;border-bottom:1px solid #222;padding-bottom:4px;margin-bottom:7px}h3{font-size:10.5pt;margin:9px 0 2px}p{margin:2px 0}li{margin:2px 0 2px 18px}.spacer{height:4px}${templateCss}
  </style></head><body>${html}</body></html>`);
  popup.document.close();
  window.setTimeout(() => popup.print(), 250);
  return true;
}
