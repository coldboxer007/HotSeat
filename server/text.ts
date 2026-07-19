const STOP_WORDS = new Set([
  'about', 'after', 'again', 'against', 'also', 'among', 'and', 'are', 'because',
  'been', 'before', 'being', 'between', 'both', 'but', 'can', 'could', 'did',
  'does', 'doing', 'each', 'for', 'from', 'had', 'has', 'have', 'having', 'how',
  'into', 'its', 'just', 'more', 'most', 'not', 'our', 'out', 'over', 'role',
  'should', 'than', 'that', 'the', 'their', 'them', 'then', 'there', 'these',
  'they', 'this', 'through', 'under', 'using', 'very', 'was', 'were', 'what',
  'when', 'where', 'which', 'while', 'who', 'will', 'with', 'would', 'you',
  'your', 'years', 'work', 'working', 'team', 'teams', 'candidate', 'required',
  'preferred', 'including', 'experience', 'responsibilities', 'skills',
  'end', 'plus', 'looking', 'strong', 'used', 'uses', 'million',
]);

const KNOWN_SKILLS = [
  'accessibility', 'agile', 'ai', 'analytics', 'angular', 'ansible', 'aws',
  'azure', 'c#', 'c++', 'ci/cd', 'communication', 'css', 'customer success',
  'cybersecurity', 'data analysis', 'data engineering', 'distributed systems', 'docker', 'express',
  'figma', 'gcp', 'git', 'go', 'graphql', 'html', 'java', 'javascript', 'jira',
  'incident response', 'kafka', 'kotlin', 'kubernetes', 'leadership', 'machine learning', 'message queues', 'mongodb',
  'mysql', 'next.js', 'node.js', 'nosql', 'postgresql', 'product management',
  'observability', 'project management', 'python', 'pytorch', 'react', 'redis', 'rest api',
  'ruby', 'rust', 'salesforce', 'scala', 'scrum', 'seo', 'sql', 'swift',
  'system design', 'tailwind', 'tensorflow', 'terraform', 'typescript', 'user research', 'vue',
  'cloud infrastructure', 'developer platforms', 'edge computing', 'written communication',
];

const SECTION_ALIASES: Record<string, string> = {
  'professional summary': 'Summary',
  'career summary': 'Summary',
  'profile': 'Summary',
  'summary': 'Summary',
  'work experience': 'Experience',
  'professional experience': 'Experience',
  'employment history': 'Experience',
  'experience': 'Experience',
  'technical skills': 'Skills',
  'core skills': 'Skills',
  'competencies': 'Skills',
  'skills': 'Skills',
  'education': 'Education',
  'projects': 'Projects',
  'research & projects': 'Research & Projects',
  'research and projects': 'Research & Projects',
  'selected projects': 'Projects',
  'academic projects': 'Projects',
  'certifications': 'Certifications',
  'achievements & certifications': 'Achievements & Certifications',
  'achievements and certifications': 'Achievements & Certifications',
  'awards & certifications': 'Awards & Certifications',
  'awards': 'Awards',
  'publications': 'Publications',
  'volunteer experience': 'Volunteer Experience',
};

export function normalizeText(value: unknown, maxLength = 120_000): string {
  if (typeof value !== 'string') return '';

  return value
    .normalize('NFKC')
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\t\f\v]+/g, ' ')
    .replace(/[ ]{2,}/g, ' ')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim()
    .slice(0, maxLength);
}

export function countWords(value: string): number {
  return value.match(/[\p{L}\p{N}][\p{L}\p{N}'’+.#/-]*/gu)?.length ?? 0;
}

export function excerpt(value: string, maxLength = 180): string {
  const compact = normalizeText(value, maxLength * 3).replace(/\s+/g, ' ');
  if (compact.length <= maxLength) return compact;
  return `${compact.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

export function extractKeywords(jobText: string, limit = 16): string[] {
  const normalized = normalizeText(jobText).toLowerCase();
  const foundSkills = KNOWN_SKILLS.filter((skill) => containsKeyword(normalized, skill));

  const frequencies = new Map<string, number>();
  for (const raw of normalized.match(/[a-z][a-z0-9+#.-]{2,}/g) ?? []) {
    const word = raw.replace(/^[-.]+|[-.]+$/g, '');
    if (!word || STOP_WORDS.has(word) || /^\d+$/.test(word)) continue;
    frequencies.set(word, (frequencies.get(word) ?? 0) + 1);
  }

  const frequentWords = [...frequencies.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([word]) => word);

  return [...new Set([...foundSkills, ...frequentWords])].slice(0, limit);
}

export function containsKeyword(haystack: string, keyword: string): boolean {
  const normalizedHaystack = haystack.toLowerCase();
  const normalizedKeyword = keyword.toLowerCase();
  if (/^[a-z0-9]+$/i.test(normalizedKeyword)) {
    return new RegExp(`(^|[^a-z0-9])${escapeRegExp(normalizedKeyword)}([^a-z0-9]|$)`, 'i').test(
      normalizedHaystack,
    );
  }
  return normalizedHaystack.includes(normalizedKeyword);
}

export function findEvidence(text: string, keyword: string): string {
  const lines = normalizeText(text)
    .split(/\n|(?<=[.!?])\s+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const match = lines.find((line) => containsKeyword(line, keyword));
  return excerpt(match ?? `Keyword appears in the supplied resume: ${keyword}.`, 180);
}

export interface ParsedResume {
  header: string[];
  sections: Array<{ title: string; lines: string[] }>;
}

export function parseResumeSections(resumeText: string): ParsedResume {
  const header: string[] = [];
  const sections: ParsedResume['sections'] = [];
  let current: ParsedResume['sections'][number] | undefined;

  for (const rawLine of normalizeText(resumeText).split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;

    // Extractors often uppercase the candidate name; the first content line is
    // identity, not a section title.
    if (header.length === 0 && sections.length === 0) {
      header.push(line);
      continue;
    }

    const headingKey = line
      .replace(/[:|]+$/g, '')
      .replace(/\s+/g, ' ')
      .toLowerCase();
    const aliasedHeading = SECTION_ALIASES[headingKey];
    const looksLikeHeading =
      aliasedHeading ??
      (/^[A-Z][A-Z &/-]{2,30}$/.test(line) && countWords(line) <= 4
        ? toTitleCase(line)
        : undefined);

    if (looksLikeHeading) {
      current = { title: looksLikeHeading, lines: [] };
      sections.push(current);
      continue;
    }

    if (current) current.lines.push(line);
    else header.push(line);
  }

  if (sections.length === 0 && header.length > 2) {
    const [name, ...body] = header;
    return { header: [name], sections: [{ title: 'Experience', lines: body }] };
  }

  return { header, sections };
}

export function resumeToMarkdown(resumeText: string): string {
  const parsed = parseResumeSections(resumeText);
  const output: string[] = [];

  if (parsed.header.length > 0) {
    output.push(`# ${parsed.header[0]}`);
    const contact = sanitizeResumeContacts(parsed.header.slice(1));
    if (contact.length > 0) output.push('', contact.join(' | '));
  }

  for (const section of parsed.sections) {
    output.push('', `## ${section.title}`, '');
    let lastKind: 'entry' | 'bullet' | 'text' | undefined;
    let pendingBullet = false;
    for (const line of section.lines) {
      if (/^[•*−–—-]\s*/.test(line)) {
        const bullet = line.replace(/^[•*−–—-]\s*/, '').trim();
        if (!bullet) {
          pendingBullet = true;
          lastKind = 'bullet';
          continue;
        }
        output.push(`- ${bullet}`);
        pendingBullet = false;
        lastKind = 'bullet';
      } else if (pendingBullet) {
        output.push(`- ${line}`);
        pendingBullet = false;
        lastKind = 'bullet';
      } else if (looksLikeResumeEntry(line)) {
        output.push(`### ${normalizeEntrySeparators(line)}`);
        lastKind = 'entry';
      } else if (lastKind === 'bullet' && output.length > 0) {
        // PDF text extraction commonly hard-wraps one bullet across several
        // physical lines. Keep it one semantic bullet in every renderer.
        output[output.length - 1] = `${output[output.length - 1]} ${line}`;
      } else if (lastKind === 'entry' && output.length > 0) {
        const detail = normalizeResumeDetail(line);
        const detailParts = detail.split(/\s+[|]\s+/).filter(Boolean);
        if (detailParts.length > 1 && detailParts.some(isResumeMetaPart)) {
          const headingParts = output[output.length - 1].replace(/^###\s+/, '').split(/\s+[|]\s+/).filter(Boolean);
          const content = [...headingParts.filter((part) => !isResumeMetaPart(part)), ...detailParts.filter((part) => !isResumeMetaPart(part))];
          const meta = [...headingParts.filter(isResumeMetaPart), ...detailParts.filter(isResumeMetaPart)];
          output[output.length - 1] = `### ${[...content, ...meta].join(' | ')}`;
        } else {
          output.push(detail);
          lastKind = 'text';
        }
      } else {
        output.push(normalizeResumeDetail(line));
        lastKind = 'text';
      }
    }
  }

  return output.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export interface StructuredResumeContent {
  name: string;
  contact: string[];
  sections: Array<{
    title: string;
    entries: Array<{
      primary: string;
      secondary: string;
      meta: string;
      details: string[];
      bullets: string[];
    }>;
    lines: string[];
  }>;
}

export function structuredResumeToMarkdown(content: StructuredResumeContent): string {
  const output: string[] = [`# ${normalizeText(content.name, 180) || 'Candidate'}`];
  const contact = sanitizeResumeContacts(content.contact);
  if (contact.length) output.push('', contact.join(' | '));
  for (const section of content.sections.slice(0, 14)) {
    const title = normalizeText(section.title, 120);
    if (!title) continue;
    output.push('', `## ${title}`, '');
    for (const entry of section.entries.slice(0, 30)) {
      const heading = [entry.primary, entry.secondary, entry.meta]
        .map((value) => normalizeText(value, 500))
        .filter(Boolean)
        .join(' | ');
      if (heading) output.push(`### ${normalizeEntrySeparators(heading)}`);
      for (const detail of entry.details.slice(0, 6)) {
        const clean = normalizeText(detail, 1_000);
        if (clean) output.push(clean);
      }
      for (const bullet of entry.bullets.slice(0, 12)) {
        const clean = normalizeText(bullet, 2_000).replace(/^[•*−–—-]\s*/, '');
        if (clean) output.push(`- ${clean}`);
      }
    }
    for (const line of section.lines.slice(0, 30)) {
      const clean = normalizeText(line, 2_000);
      if (!clean) continue;
      output.push(/^[•*−–—-]\s*/.test(clean) ? `- ${clean.replace(/^[•*−–—-]\s*/, '')}` : clean);
    }
  }
  return output.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function sanitizeResumeContacts(values: string[]): string[] {
  const found: string[] = [];
  const add = (value: string) => {
    const clean = value.trim().replace(/[|·•]+$/g, '').trim();
    if (clean && !found.some((item) => item.toLowerCase() === clean.toLowerCase())) found.push(clean);
  };
  for (const raw of values) {
    const value = normalizeText(raw, 800)
      .replace(/\\(?:faPhone|faEnvelope|faLinkedin|faGlobe)\b/g, ' ')
      .replace(/[☎✉📧🌐🔗#·•ï]/g, ' ');
    const withoutEmails = value.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, (email) => {
      add(email);
      return ' ';
    });
    for (const match of value.matchAll(/(?:https?:\/\/)?(?:www\.)?(?:linkedin\.com|github\.com|gitlab\.com)\/[A-Za-z0-9_./-]+/gi)) add(match[0].replace(/^https?:\/\//i, ''));
    for (const match of withoutEmails.matchAll(/(?:https?:\/\/)?(?:www\.)?[A-Za-z0-9][A-Za-z0-9.-]+\.(?:com|org|net|io|ai|dev|co|in)(?:\/[A-Za-z0-9_./-]*)?/gi)) add(match[0].replace(/^https?:\/\//i, ''));
    const phone = value.match(/\+?\d[\d ()-]{7,}\d/);
    if (phone) add(phone[0].replace(/\s+/g, ' ').trim());
    if (!/@|https?:|www\.|\.(?:com|org|net|io|ai|dev|co|in)\b/i.test(value) && !phone) {
      const plain = value.replace(/^[^A-Za-z0-9+]+/, '').replace(/[^A-Za-z0-9),.+-]+$/g, '').trim();
      if (plain && plain.length <= 80 && !/^[#·|]+$/.test(plain)) add(plain);
    }
  }
  return found.slice(0, 8);
}

export function escapeLatex(value: string): string {
  const replacements: Record<string, string> = {
    '\\': '\\textbackslash{}',
    '&': '\\&',
    '%': '\\%',
    '$': '\\$',
    '#': '\\#',
    '_': '\\_',
    '{': '\\{',
    '}': '\\}',
    '~': '\\textasciitilde{}',
    '^': '\\textasciicircum{}',
  };
  return value.replace(/[\\&%$#_{}~^]/g, (character) => replacements[character] ?? character);
}

export type LatexTemplateId =
  | 'research_compact'
  | 'modern_classic'
  | 'minimal_ats'
  | 'cascade_teal'
  | 'sterling_finance'
  | 'folio_academic';

export const LATEX_TEMPLATE_META: Array<{ id: LatexTemplateId; name: string; tagline: string }> = [
  { id: 'research_compact', name: 'Research Compact', tagline: 'Dense, technical, achievement-led' },
  { id: 'modern_classic', name: 'Modern Classic', tagline: 'Polished whitespace with restrained color' },
  { id: 'minimal_ats', name: 'Minimal ATS', tagline: 'Maximum parsing reliability and clarity' },
  { id: 'cascade_teal', name: 'Cascade', tagline: 'Designed serif with a restrained teal signal' },
  { id: 'sterling_finance', name: 'Sterling', tagline: 'Compact finance and consulting one-pager' },
  { id: 'folio_academic', name: 'Folio', tagline: 'Research-led academic hierarchy' },
];

interface LatexResumeDocument {
  name: string;
  contact: string[];
  sections: Array<{ title: string; lines: Array<{ kind: 'entry' | 'bullet' | 'text'; text: string }> }>;
}

export function buildLatexTemplates(markdown: string) {
  return LATEX_TEMPLATE_META.map((template) => ({
    ...template,
    latex: resumeToLatex(markdown, template.id),
  }));
}

export function resumeToLatex(resumeText: string, template: LatexTemplateId = 'research_compact'): string {
  const source = /^#\s+/m.test(resumeText) ? resumeText : resumeToMarkdown(resumeText);
  const document = parseMarkdownResume(source);
  const body = renderLatexBody(orderLatexSections(document, template));
  const header = renderLatexHeader(document, template);
  return latexPreamble(template, header, body);
}

function parseMarkdownResume(markdown: string): LatexResumeDocument {
  const document: LatexResumeDocument = { name: 'Candidate', contact: [], sections: [] };
  let current: LatexResumeDocument['sections'][number] | undefined;
  for (const raw of normalizeText(markdown).split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (/^#\s+/.test(line)) {
      document.name = stripMarkdown(line.replace(/^#\s+/, '')) || 'Candidate';
      continue;
    }
    if (/^##\s+/.test(line)) {
      current = { title: stripMarkdown(line.replace(/^##\s+/, '')), lines: [] };
      document.sections.push(current);
      continue;
    }
    if (!current) {
      for (const part of stripMarkdown(line).split(/\s*[|]\s*/).filter(Boolean)) {
        document.contact.push(...sanitizeResumeContacts([part]));
      }
      continue;
    }
    if (/^###\s+/.test(line)) current.lines.push({ kind: 'entry', text: line.replace(/^###\s+/, '') });
    else if (/^[-*•]\s+/.test(line)) current.lines.push({ kind: 'bullet', text: line.replace(/^[-*•]\s+/, '') });
    else current.lines.push({ kind: looksLikeResumeEntry(line) ? 'entry' : 'text', text: line });
  }
  return document;
}

function renderLatexHeader(document: LatexResumeDocument, template: LatexTemplateId): string {
  const contact = document.contact.map(latexContact).join(' \\,\\textbullet\\, ');
  const name = latexInline(document.name);
  const uppercaseName = template === 'research_compact' || template === 'sterling_finance';
  const leftAligned = template === 'cascade_teal' || template === 'folio_academic';
  const environment = leftAligned ? 'flushleft' : 'center';
  return [
    `\\begin{${environment}}`,
    `  {\\namefont ${uppercaseName ? `\\MakeUppercase{${name}}` : name}}\\\\[3pt]`,
    contact ? `  {\\contactfont ${contact}}` : '',
    `\\end{${environment}}`,
  ].filter(Boolean).join('\n');
}

function orderLatexSections(document: LatexResumeDocument, template: LatexTemplateId): LatexResumeDocument {
  const orders: Partial<Record<LatexTemplateId, string[]>> = {
    cascade_teal: ['summary', 'skills', 'experience', 'work experience', 'research & projects', 'projects', 'education', 'achievements & certifications', 'certifications', 'awards'],
    sterling_finance: ['summary', 'education', 'experience', 'work experience', 'research & projects', 'projects', 'skills', 'achievements & certifications', 'certifications', 'awards'],
    folio_academic: ['summary', 'education', 'research & projects', 'projects', 'publications', 'experience', 'work experience', 'achievements & certifications', 'awards', 'skills', 'certifications'],
  };
  const order = orders[template];
  if (!order) return document;
  const sections = document.sections
    .map((section, index) => ({ section, index }))
    .sort((a, b) => {
      const aRank = order.indexOf(a.section.title.toLowerCase());
      const bRank = order.indexOf(b.section.title.toLowerCase());
      return (aRank < 0 ? 100 + a.index : aRank) - (bRank < 0 ? 100 + b.index : bRank);
    })
    .map(({ section }) => section);
  return { ...document, sections };
}

function renderLatexBody(document: LatexResumeDocument): string {
  const output: string[] = [];
  for (const section of document.sections) {
    output.push(`\\resumesection{${latexInline(section.title)}}`);
    let inList = false;
    for (const line of section.lines) {
      if (line.kind === 'bullet' && !inList) {
        output.push('\\begin{resumeitems}');
        inList = true;
      } else if (line.kind !== 'bullet' && inList) {
        output.push('\\end{resumeitems}');
        inList = false;
      }
      if (line.kind === 'bullet') output.push(`  \\resumeitem{${latexInline(line.text)}}`);
      else if (line.kind === 'entry') {
        const entry = splitResumeEntry(line.text);
        output.push(`\\resumeentry{${latexInline(entry.main)}}{${latexInline(entry.meta)}}`);
      }
      else output.push(`\\resumetext{${latexInline(line.text)}}`);
    }
    if (inList) output.push('\\end{resumeitems}');
  }
  return output.join('\n');
}

function latexPreamble(template: LatexTemplateId, header: string, body: string): string {
  const shared = [
    '\\usepackage{iftex}',
    '\\usepackage[T1]{fontenc}',
    '\\ifPDFTeX\\usepackage[utf8]{inputenc}\\fi',
    '\\usepackage[hidelinks]{hyperref}',
    '\\usepackage{enumitem}',
    '\\usepackage{tabularx}',
    '\\usepackage{microtype}',
    '\\ifPDFTeX\\DisableLigatures{encoding = *, family = *}\\fi',
    '\\ifPDFTeX',
    '  \\IfFileExists{glyphtounicode.tex}{\\input{glyphtounicode}}{}',
    '  \\pdfgentounicode=1',
    '\\fi',
    '\\setlength{\\parindent}{0pt}',
    '\\setlength{\\parskip}{0pt}',
    '\\setlength{\\tabcolsep}{0pt}',
    '\\urlstyle{same}',
    '\\pagestyle{empty}',
    '\\raggedright',
    '\\raggedbottom',
    '\\emergencystretch=2em',
    '\\newcommand{\\resumemetasep}[1]{\\if\\relax\\detokenize{#1}\\relax\\else\\textbar\\enspace\\fi}',
  ];
  const styles: Record<LatexTemplateId, string[]> = {
    research_compact: [
      '\\usepackage[letterpaper,top=0.46in,bottom=0.46in,left=0.55in,right=0.55in]{geometry}',
      '\\usepackage{lmodern}',
      '\\newcommand{\\namefont}{\\fontsize{21}{23}\\selectfont\\bfseries}',
      '\\newcommand{\\contactfont}{\\small}',
      '\\newcommand{\\resumesection}[1]{\\vspace{5pt}{\\large\\bfseries\\MakeUppercase{#1}}\\par\\vspace{1pt}\\hrule\\vspace{3pt}}',
      '\\newcommand{\\resumeentry}[2]{\\vspace{1pt}\\noindent\\begin{tabularx}{\\textwidth}{@{}>{\\raggedright\\arraybackslash}X@{\\hspace{8pt}}r@{}}\\textbf{#1} & \\textbf{\\small \\resumemetasep{#2}#2}\\end{tabularx}\\par\\vspace{-1pt}}',
      '\\newcommand{\\resumetext}[1]{{\\small #1}\\par}',
      '\\newenvironment{resumeitems}{\\begin{itemize}[leftmargin=0.16in,itemsep=1pt,topsep=2pt,parsep=0pt]}{\\end{itemize}\\vspace{-2pt}}',
      '\\newcommand{\\resumeitem}[1]{\\item\\small #1}',
    ],
    modern_classic: [
      '\\usepackage[letterpaper,top=0.62in,bottom=0.62in,left=0.72in,right=0.72in]{geometry}',
      '\\usepackage[scaled=0.94]{helvet}',
      '\\renewcommand{\\familydefault}{\\sfdefault}',
      '\\usepackage{xcolor}',
      '\\definecolor{accent}{HTML}{174C3C}',
      '\\newcommand{\\namefont}{\\fontsize{22}{24}\\selectfont\\bfseries}',
      '\\newcommand{\\contactfont}{\\small\\color{black!72}}',
      '\\newcommand{\\resumesection}[1]{\\vspace{8pt}{\\large\\bfseries\\color{accent} #1}\\par\\vspace{2pt}{\\color{accent}\\hrule}\\vspace{4pt}}',
      '\\newcommand{\\resumeentry}[2]{\\vspace{2pt}\\noindent\\begin{tabularx}{\\textwidth}{@{}>{\\raggedright\\arraybackslash}X@{\\hspace{10pt}}r@{}}\\textbf{#1} & {\\small\\color{black!72} \\resumemetasep{#2}#2}\\end{tabularx}\\par}',
      '\\newcommand{\\resumetext}[1]{{\\small\\color{black!85} #1}\\par}',
      '\\newenvironment{resumeitems}{\\begin{itemize}[leftmargin=0.18in,itemsep=2pt,topsep=3pt,parsep=0pt]}{\\end{itemize}\\vspace{-1pt}}',
      '\\newcommand{\\resumeitem}[1]{\\item\\small #1}',
    ],
    minimal_ats: [
      '\\usepackage[letterpaper,margin=0.68in]{geometry}',
      '\\usepackage{lmodern}',
      '\\newcommand{\\namefont}{\\fontsize{20}{22}\\selectfont\\bfseries}',
      '\\newcommand{\\contactfont}{\\small}',
      '\\newcommand{\\resumesection}[1]{\\vspace{7pt}\\textbf{#1}\\par\\vspace{2pt}\\hrule\\vspace{4pt}}',
      '\\newcommand{\\resumeentry}[2]{\\vspace{1pt}\\noindent\\begin{tabularx}{\\textwidth}{@{}>{\\raggedright\\arraybackslash}X@{\\hspace{8pt}}r@{}}\\textbf{#1} & {\\small \\resumemetasep{#2}#2}\\end{tabularx}\\par}',
      '\\newcommand{\\resumetext}[1]{{\\small #1}\\par}',
      '\\newenvironment{resumeitems}{\\begin{itemize}[leftmargin=0.2in,itemsep=2pt,topsep=2pt,parsep=0pt]}{\\end{itemize}\\vspace{-1pt}}',
      '\\newcommand{\\resumeitem}[1]{\\item\\small #1}',
    ],
    cascade_teal: [
      '\\usepackage[letterpaper,top=0.52in,bottom=0.52in,left=0.62in,right=0.62in]{geometry}',
      '\\usepackage{lmodern}',
      '\\usepackage{xcolor}',
      '\\definecolor{accent}{HTML}{1F6F6B}',
      '\\newcommand{\\namefont}{\\fontsize{24}{27}\\selectfont\\bfseries\\color{accent}}',
      '\\newcommand{\\contactfont}{\\small\\color{black!68}}',
      '\\newcommand{\\resumesection}[1]{\\vspace{6pt}{\\large\\bfseries\\color{accent}\\MakeUppercase{#1}}\\par\\vspace{1pt}{\\color{accent}\\hrule height 1pt}\\vspace{3pt}}',
      '\\newcommand{\\resumeentry}[2]{\\vspace{1pt}\\noindent\\begin{tabularx}{\\textwidth}{@{}>{\\raggedright\\arraybackslash}X@{\\hspace{9pt}}r@{}}\\textbf{#1} & {\\small\\color{black!68} \\resumemetasep{#2}#2}\\end{tabularx}\\par}',
      '\\newcommand{\\resumetext}[1]{{\\small\\color{black!86} #1}\\par}',
      '\\newenvironment{resumeitems}{\\begin{itemize}[leftmargin=0.17in,itemsep=1.5pt,topsep=2pt,parsep=0pt]}{\\end{itemize}\\vspace{-1pt}}',
      '\\newcommand{\\resumeitem}[1]{\\item\\small #1}',
    ],
    sterling_finance: [
      '\\usepackage[letterpaper,top=0.44in,bottom=0.44in,left=0.52in,right=0.52in]{geometry}',
      '\\usepackage{lmodern}',
      '\\newcommand{\\namefont}{\\fontsize{22}{24}\\selectfont\\bfseries}',
      '\\newcommand{\\contactfont}{\\small}',
      '\\newcommand{\\resumesection}[1]{\\vspace{4pt}{\\normalsize\\bfseries #1}\\par\\vspace{1pt}\\hrule height 0.8pt\\vspace{2pt}}',
      '\\newcommand{\\resumeentry}[2]{\\noindent\\begin{tabularx}{\\textwidth}{@{}>{\\raggedright\\arraybackslash}X@{\\hspace{7pt}}r@{}}\\textbf{#1} & {\\small \\resumemetasep{#2}#2}\\end{tabularx}\\par\\vspace{-1pt}}',
      '\\newcommand{\\resumetext}[1]{{\\small #1}\\par}',
      '\\newenvironment{resumeitems}{\\begin{itemize}[leftmargin=0.15in,itemsep=0.7pt,topsep=1pt,parsep=0pt]}{\\end{itemize}\\vspace{-2pt}}',
      '\\newcommand{\\resumeitem}[1]{\\item\\small #1}',
    ],
    folio_academic: [
      '\\usepackage[letterpaper,top=0.54in,bottom=0.54in,left=0.66in,right=0.66in]{geometry}',
      '\\usepackage{lmodern}',
      '\\usepackage{xcolor}',
      '\\definecolor{accent}{HTML}{6E1F2E}',
      '\\newcommand{\\namefont}{\\fontsize{25}{28}\\selectfont\\bfseries\\color{accent}}',
      '\\newcommand{\\contactfont}{\\small\\color{black!70}}',
      '\\newcommand{\\resumesection}[1]{\\vspace{7pt}{\\large\\bfseries\\color{accent} #1}\\par\\vspace{1pt}\\hrule\\vspace{3pt}}',
      '\\newcommand{\\resumeentry}[2]{\\vspace{1pt}\\noindent\\begin{tabularx}{\\textwidth}{@{}>{\\raggedright\\arraybackslash}X@{\\hspace{9pt}}r@{}}\\textbf{#1} & {\\small\\color{black!68} \\resumemetasep{#2}#2}\\end{tabularx}\\par}',
      '\\newcommand{\\resumetext}[1]{{\\small #1}\\par}',
      '\\newenvironment{resumeitems}{\\begin{itemize}[leftmargin=0.18in,itemsep=1.4pt,topsep=2pt,parsep=0pt]}{\\end{itemize}\\vspace{-1pt}}',
      '\\newcommand{\\resumeitem}[1]{\\item\\small #1}',
    ],
  };
  return [
    '\\documentclass[10pt]{article}',
    ...shared,
    ...styles[template],
    '\\begin{document}',
    header,
    '\\vspace{-5pt}',
    body,
    '\\end{document}',
    '',
  ].join('\n');
}

function latexInline(value: string): string {
  const normalized = value
    .replace(/\[([^\]]+)]\(([^)]+)\)/g, '$1 ($2)')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, '...')
    .replace(/×/g, 'x')
    .replace(/·/g, ' | ')
    .replace(/[—–]/g, '--')
    .replace(/→/g, '->');
  return normalized.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean).map((part) => {
    if (part.startsWith('**') && part.endsWith('**')) return `\\textbf{${escapeLatex(part.slice(2, -2))}}`;
    if (part.startsWith('*') && part.endsWith('*')) return `\\textit{${escapeLatex(part.slice(1, -1))}}`;
    return escapeLatex(part);
  }).join('');
}

function latexContact(value: string): string {
  const clean = stripMarkdown(value).trim();
  if (/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(clean)) {
    return `\\href{mailto:${escapeLatexTarget(clean)}}{${latexInline(clean)}}`;
  }
  if (/^(?:https?:\/\/)?(?:www\.)?[A-Za-z0-9][A-Za-z0-9.-]+\.[A-Za-z]{2,}(?:\/\S*)?$/i.test(clean)) {
    const target = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
    return `\\href{${escapeLatexTarget(target)}}{${latexInline(clean.replace(/^https?:\/\//i, ''))}}`;
  }
  return latexInline(clean);
}

function escapeLatexTarget(value: string): string {
  return value
    .replace(/\\/g, '/')
    .replace(/%/g, '\\%')
    .replace(/#/g, '\\#')
    .replace(/_/g, '\\_')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}');
}

function stripMarkdown(value: string): string {
  return value.replace(/\*\*/g, '').replace(/\*/g, '').replace(/\[([^\]]+)]\([^)]+\)/g, '$1').trim();
}

function looksLikeResumeEntry(value: string): boolean {
  return /(?:\b(?:19|20)\d{2}\b|(?:[A-Za-z),])(?:19|20)\d{2}\b|(?:[A-Za-z),])(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(?:19|20)\d{2}\b|\bpresent\b|\s[|]\s)/i.test(value) && value.length < 240;
}

function normalizeEntrySeparators(value: string): string {
  return value
    .replace(/([A-Za-z),])((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(?:19|20)\d{2})/gi, '$1 | $2')
    .replace(/([A-Za-z),])((?:19|20)\d{2})(?=\s*(?:[-–—]|$))/g, '$1 | $2')
    .replace(/\s*[|]\s*/g, ' | ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function normalizeResumeDetail(value: string): string {
  return value
    .replace(/([a-z)])(Remote\b|Mumbai\b|Bengaluru\b|Bangalore\b|Delhi\b|Pune\b|Hyderabad\b|Chennai\b)/g, '$1 | $2')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function splitResumeEntry(value: string): { main: string; meta: string } {
  const normalized = normalizeEntrySeparators(value);
  const parts = normalized.split(/\s+[|]\s+/).map((part) => part.trim()).filter(Boolean);
  if (parts.length <= 1) return { main: normalized, meta: '' };
  const content: string[] = [];
  const meta: string[] = [];
  for (const [index, part] of parts.entries()) {
    const isMeta = index > 0 && isResumeMetaPart(part);
    (isMeta ? meta : content).push(part);
  }
  return { main: content.join(' | '), meta: meta.join(' · ') };
}

function isResumeMetaPart(value: string): boolean {
  return /(?:\b(?:19|20)\d{2}\b|\bpresent\b|\bremote\b|\b(?:India|USA|UK|Canada|Europe|Switzerland)\b)/i.test(value);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toTitleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}
