import { describe, expect, it } from 'vitest';
import { buildInterviewTurn, buildLocalMatch, buildLocalTailoredResume, buildLocalVerdict } from './fallbacks';
import {
  escapeLatex,
  extractKeywords,
  normalizeText,
  parseResumeSections,
  resumeToLatex,
  resumeToMarkdown,
  sanitizeResumeContacts,
  splitResumeEntry,
  structuredResumeToMarkdown,
} from './text';
import { findUnsupportedHardFacts } from './ai';

const resume = `Jane Doe
jane@example.com | +1 555 555 0100

SUMMARY
Software engineer focused on reliable web products.

EXPERIENCE
Acme — Engineer — 2023
- Built React and TypeScript interfaces and reduced load time by 30%.

SKILLS
React, TypeScript, SQL

EDUCATION
BSc Computer Science`;

const job = `Senior Frontend Engineer
Build React and TypeScript products with strong accessibility. Work with SQL, AWS, Docker, and Kubernetes. Lead performance improvements.`;

describe('fallback text parsers', () => {
  it('normalizes unsafe control characters and recognizes common resume sections', () => {
    const parsed = parseResumeSections(normalizeText(`${resume}\u0000`));

    expect(parsed.header[0]).toBe('Jane Doe');
    expect(parsed.sections.map((section) => section.title)).toEqual([
      'Summary',
      'Experience',
      'Skills',
      'Education',
    ]);
  });

  it('extracts deterministic job keywords and escapes LaTeX metacharacters', () => {
    expect(extractKeywords(job, 8)).toEqual(
      expect.arrayContaining(['accessibility', 'aws', 'docker', 'kubernetes', 'react', 'sql', 'typescript']),
    );
    expect(escapeLatex('R&D_50%')).toBe('R\\&D\\_50\\%');
    expect(resumeToLatex(resume)).toContain('\\begin{document}');
    expect(resumeToLatex(resume)).toContain('reduced load time by 30\\%');
  });

  it('repairs collapsed PDF extraction into distinct sections, entries, and bullets', () => {
    const extracted = `SAHIL TANNA
91 90224 22222 | # · sahiltanna7@gmail.com | ï · linkedin.com/in/Sahiltanna7 | · 1horizon-ai.com
EDUCATION
SVKM's NMIMS, Mumbai2023 – 2026
B.Sc. in Data ScienceMumbai, India
Research & Projects
Gemmatron: Reasoning in Lightweight LLMs | Google Tunix Hackathon — Honorable MentionNov 2025 – Jan 2026
−Designed a 3-stage post-training curriculum on Gemma-2 2B.
and kept the wrapped continuation attached to the same achievement.
TECHNICAL SKILLS
Python, JAX, LoRA, GRPO`;

    const markdown = resumeToMarkdown(extracted);
    expect(markdown).toContain('## Education');
    expect(markdown).toContain("### SVKM's NMIMS, Mumbai | B.Sc. in Data Science | 2023 – 2026 | Mumbai, India");
    expect(markdown).toContain('## Research & Projects');
    expect(markdown).toContain('### Gemmatron: Reasoning in Lightweight LLMs | Google Tunix Hackathon — Honorable Mention | Nov 2025 – Jan 2026');
    expect(markdown).toContain('- Designed a 3-stage post-training curriculum on Gemma-2 2B. and kept the wrapped continuation');
    expect(markdown).not.toContain('ï');
  });

  it('renders structured resume content without collapsing dates or section boundaries', () => {
    const markdown = structuredResumeToMarkdown({
      name: 'Sahil Tanna',
      contact: ['+91 90224 22222', 'sahiltanna7@gmail.com', 'linkedin.com/in/Sahiltanna7'],
      sections: [
        {
          title: 'Education',
          entries: [{
            primary: "SVKM's NMIMS, Mumbai",
            secondary: 'B.Sc. in Data Science',
            meta: '2023--2026',
            details: ['Mumbai, India'],
            bullets: [],
          }],
          lines: [],
        },
        {
          title: 'Research & Projects',
          entries: [{
            primary: 'Gemmatron: Reasoning in Lightweight LLMs',
            secondary: 'Google Tunix Hackathon — Honorable Mention',
            meta: 'Nov 2025--Jan 2026',
            details: [],
            bullets: ['Designed a 3-stage post-training curriculum.'],
          }],
          lines: [],
        },
      ],
    });

    expect(markdown).toContain("### SVKM's NMIMS, Mumbai | B.Sc. in Data Science | 2023--2026");
    expect(markdown).toContain('## Research & Projects');
    expect(splitResumeEntry('A very long project name | Hackathon Winner | Sep 2025')).toEqual({
      main: 'A very long project name | Hackathon Winner',
      meta: 'Sep 2025',
    });
    expect(splitResumeEntry('Mindrift | AI Research Assistant | Sep 2025--Present | Remote, Switzerland')).toEqual({
      main: 'Mindrift | AI Research Assistant',
      meta: 'Sep 2025--Present · Remote, Switzerland',
    });
    expect(sanitizeResumeContacts(['# · test@example.com | ï · linkedin.com/in/test'])).toEqual([
      'test@example.com',
      'linkedin.com/in/test',
    ]);
  });

  it('accepts dates that PDF extraction attached to the preceding word', () => {
    expect(findUnsupportedHardFacts('NMIMS, Mumbai2023 – 2026\nSchool2022', 'NMIMS | 2023--2026\nSchool | 2022')).toEqual([]);
    expect(findUnsupportedHardFacts('School2022', 'School | 2024')).toEqual(['2024']);
  });
});

describe('deterministic product fallbacks', () => {
  it('keeps unsupported requirements missing instead of fabricating evidence', () => {
    const match = buildLocalMatch(resume, job);

    expect(match.matchedSkills.map((item) => item.skill)).toEqual(
      expect.arrayContaining(['react', 'sql', 'typescript']),
    );
    expect(match.missingSkills.map((item) => item.skill)).toEqual(
      expect.arrayContaining(['aws', 'docker', 'kubernetes']),
    );
  });

  it('generates a compilable formatting-only tailored resume fallback', () => {
    const tailored = buildLocalTailoredResume({
      resumeText: resume,
      jobText: job,
      role: 'Senior Frontend Engineer',
      company: 'Example Co',
    });

    expect(tailored.meta.generatedBy).toBe('local_fallback');
    expect(tailored.keywordsAdded).toEqual([]);
    expect(tailored.markdown).toContain('## Experience');
    expect(tailored.latex).toMatch(/\\documentclass[\s\S]*\\end\{document\}/);
    expect(tailored.latexTemplates).toHaveLength(6);
    expect(tailored.latexTemplates.map((template) => template.id)).toEqual([
      'research_compact', 'modern_classic', 'minimal_ats', 'cascade_teal', 'sterling_finance', 'folio_academic',
    ]);
    expect(tailored.latexTemplates.every((template) => template.latex.includes('pdfgentounicode'))).toBe(true);
    expect(tailored.latex).toContain('\\href{mailto:jane@example.com}{jane@example.com}');
    expect(tailored.latex).toContain('\\DisableLigatures');
    expect(tailored.latex).toContain('\\textbullet');
    const cascade = tailored.latexTemplates.find((template) => template.id === 'cascade_teal')!.latex;
    const sterling = tailored.latexTemplates.find((template) => template.id === 'sterling_finance')!.latex;
    const folio = tailored.latexTemplates.find((template) => template.id === 'folio_academic')!.latex;
    expect(cascade.indexOf('\\resumesection{Skills}')).toBeLessThan(cascade.indexOf('\\resumesection{Experience}'));
    expect(sterling.indexOf('\\resumesection{Education}')).toBeLessThan(sterling.indexOf('\\resumesection{Experience}'));
    expect(folio.indexOf('\\resumesection{Education}')).toBeLessThan(folio.indexOf('\\resumesection{Experience}'));
    expect(tailored.factualGuardrail).toContain('no new skills');
  });

  it('advances a text interview with evidence events and honest camera fallback', () => {
    const turn = buildInterviewTurn({
      transcript: [
        { id: 'i1', role: 'interviewer', text: 'Tell me about a result.', startMs: 0, endMs: 1_000 },
        { id: 'c1', role: 'candidate', text: 'We worked on it and it went well.', startMs: 2_000, endMs: 5_000 },
      ],
      events: [],
      stage: 'intro',
      pressure: 20,
    });

    expect(turn.meta.generatedBy).toBe('local_fallback');
    expect(turn.events.map((event) => event.type)).toEqual(
      expect.arrayContaining(['log_answer', 'log_followup', 'set_pressure', 'advance_stage']),
    );
    expect(turn.pressure).toBeGreaterThan(20);

    const verdict = buildLocalVerdict({
      transcript: [],
      events: [],
      frames: [],
      mode: 'text',
    });
    expect(verdict.presence.available).toBe(false);
    expect(verdict.presence.dimensions).toEqual([]);
    expect(verdict.offerProbability).toBeLessThanOrEqual(45);
  });

  it('keeps the interviewer focused without turning one weak answer into an interrogation', () => {
    const weak = buildInterviewTurn({
      transcript: [
        { id: 'i1', role: 'interviewer', text: 'Tell me about the project.', startMs: 0, endMs: 1_000 },
        { id: 'c1', role: 'candidate', text: 'We worked on it and it went well.', startMs: 2_000, endMs: 4_000 },
      ],
      events: [],
      stage: 'behavioral',
      pressure: 20,
    });

    expect(weak.pressure).toBeLessThanOrEqual(82);
    expect(weak.events.filter((event) => event.type === 'log_followup')).toHaveLength(1);
    expect(weak.interviewerText.match(/\?/g)).toHaveLength(1);
    expect(weak.interviewerText).toContain('most important action');
  });

  it('reduces pressure and moves on after a strong specific answer', () => {
    const strong = buildInterviewTurn({
      transcript: [{
        id: 'c1',
        role: 'candidate',
        text: 'I designed the queue migration and chose a staged rollout because the failure risk was high. I compared two strategies, measured the pilot, and reduced processing failures by 31 percent before expanding it to every team.',
        startMs: 1_000,
        endMs: 8_000,
      }],
      events: [],
      stage: 'behavioral',
      pressure: 54,
    });

    expect(strong.pressure).toBeLessThan(54);
    expect(strong.events.some((event) => event.type === 'log_followup')).toBe(false);
    expect(strong.interviewerText).toMatch(/^Understood\./);
  });
});
