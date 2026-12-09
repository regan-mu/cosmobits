import { describe, expect, it } from 'vitest';
import {
  TEMPLATED_STAGES,
  fillTokens,
  firstNameOf,
  templateFor,
  unfilledBlanks,
  unknownTokens,
  type TemplateContext,
} from './hiring-templates';

const ctx: TemplateContext = {
  firstName: 'Amina',
  jobTitle: 'AI Engineering Intern',
  senderName: 'Regan Muthomi',
  startDate: '14 December 2026',
  duration: '2–3 months',
  compensation: 'Monthly stipend',
  workplace: 'Hybrid, Nairobi (APA Arcade, Hurlingham)',
};

describe('templates', () => {
  it('has an email for every templated stage, using only known tokens', () => {
    for (const status of TEMPLATED_STAGES) {
      const draft = templateFor(status, ctx)!;
      expect(draft).not.toBeNull();
      expect(unknownTokens(draft.subject + draft.body)).toEqual([]);
      expect(draft.body).toContain('{{firstName}}');
      expect(draft.body).not.toContain('{{senderName}}');
      expect(draft.body).toContain('Kind regards,<br>CosmoBits Technologies');
    }
  });

  it('has no standard email for NEW and HIRED', () => {
    expect(templateFor('NEW', ctx)).toBeNull();
    expect(templateFor('HIRED', ctx)).toBeNull();
  });

  it('can send shortlist, interview and rejection as written; the offer needs its blanks filled', () => {
    for (const status of ['SHORTLISTED', 'INTERVIEW', 'REJECTED'] as const) {
      const draft = templateFor(status, ctx)!;
      expect(unfilledBlanks(draft.subject + draft.body)).toEqual([]);
    }
    expect(unfilledBlanks(templateFor('OFFER', ctx)!.body)).toContain('amount');
  });

  it('words the rejection differently after an interview', () => {
    const before = templateFor('REJECTED', ctx)!.body;
    const after = templateFor('REJECTED', { ...ctx, interviewed: true })!.body;
    expect(before).toContain('Thank you for applying');
    expect(after).toContain('Thank you for interviewing');
  });

  it('puts the job facts into the offer, calling a stipend a stipend', () => {
    const body = templateFor('OFFER', ctx)!.body;
    expect(body).toContain('14 December 2026');
    expect(body).toContain('2–3 months');
    expect(body).toContain('<strong>Stipend:</strong>');
  });

  it('escapes job fields in the offer', () => {
    const body = templateFor('OFFER', { ...ctx, workplace: '<script>x</script>' })!.body;
    expect(body).not.toContain('<script>');
  });
});

describe('fillTokens', () => {
  it('fills known tokens and escapes values in HTML', () => {
    expect(fillTokens('<p>Dear {{firstName}}</p>', { firstName: 'A<b>' })).toBe('<p>Dear A&lt;b&gt;</p>');
  });
  it('leaves tokens without a value for later (bulk sends)', () => {
    expect(fillTokens('{{firstName}} / {{jobTitle}}', { jobTitle: 'X' })).toBe('{{firstName}} / X');
  });
  it('does not escape plain-text subjects', () => {
    expect(fillTokens('Offer: {{jobTitle}}', { jobTitle: 'R&D Lead' }, { html: false })).toBe('Offer: R&D Lead');
  });
});

describe('helpers', () => {
  it('finds blanks and unknown tokens', () => {
    expect(unfilledBlanks('a [[one]] b [[two]]')).toEqual(['one', 'two']);
    expect(unknownTokens('{{firstName}} {{fristName}}')).toEqual(['fristName']);
  });
  it('takes the first name', () => {
    expect(firstNameOf('  Amina Wanjiru Otieno ')).toBe('Amina');
  });
});
