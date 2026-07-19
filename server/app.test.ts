import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './app';
import { resolve } from 'node:path';

const originalAiMode = process.env.AI_MODE;

beforeAll(() => {
  process.env.AI_MODE = 'local';
});

afterAll(() => {
  if (originalAiMode === undefined) delete process.env.AI_MODE;
  else process.env.AI_MODE = originalAiMode;
});

describe('Hotseat API local-mode contract', () => {
  const app = createApp();

  it('exposes compatible health metadata without a credential', async () => {
    const response = await request(app).get('/api/health').expect(200);

    expect(response.body).toMatchObject({
      ok: true,
      status: 'ok',
      aiConfigured: false,
      ai: { configured: false },
    });
    expect(response.body.models.realtime).toBe('gpt-realtime-2.1');
  });

  it('accepts multipart text fields and returns a complete deterministic prep', async () => {
    const response = await request(app)
      .post('/api/prep')
      .field('resumeText', 'Jane Doe. Experience building React and TypeScript products with 25% faster loads.')
      .field('jobText', 'Frontend Engineer using React, TypeScript, accessibility, AWS, and testing.')
      .field('role', 'Frontend Engineer')
      .field('company', 'Example Co')
      .expect(200);

    expect(response.body.meta.generatedBy).toBe('local_fallback');
    expect(response.body.brief.role).toBe('Frontend Engineer');
    expect(response.body.brief.questionBank.length).toBeGreaterThan(0);
    expect(response.body.match.keywordCoverage.length).toBeGreaterThan(0);
  });

  it('accepts a résumé PDF together with a pasted job description', async () => {
    const response = await request(app)
      .post('/api/prep')
      .attach('resumeFile', resolve('node_modules/pdf-parse/test/data/01-valid.pdf'), { contentType: 'application/pdf' })
      .field('jobText', 'Backend Engineer role requiring Node.js, TypeScript, PostgreSQL, ownership, incident response, and observability.')
      .field('role', 'Backend Engineer')
      .field('company', 'Example Co')
      .expect(200);

    expect(response.body.documents.resumeName).toBe('01-valid.pdf');
    expect(response.body.documents.resumeText.length).toBeGreaterThan(100);
    expect(response.body.documents.jobText).toContain('observability');
  });

  it('repairs missing realtime tool events before producing a verdict', async () => {
    const response = await request(app)
      .post('/api/verdict')
      .send({
        transcript: [{
          id: 'candidate-1', role: 'candidate', startMs: 1_000, endMs: 10_000,
          text: 'I owned the database migration, compared two rollback strategies, and reduced production errors by 28 percent after the launch.',
        }],
        events: [],
        frames: [],
        mode: 'voice',
      })
      .expect(200);

    expect(response.body.offerProbability).toBeGreaterThan(0);
    expect(response.body.competencies.some((item: { score: number }) => item.score > 0)).toBe(true);
  });

  it('returns an honest text fallback signal when realtime is disabled', async () => {
    const response = await request(app).post('/api/realtime/token').send({}).expect(503);

    expect(response.body).toMatchObject({ code: 'REALTIME_UNAVAILABLE', fallback: 'text' });
    expect(response.body.clientSecret).toBeUndefined();
  });
});
