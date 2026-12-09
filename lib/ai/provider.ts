import { GoogleGenAI } from '@google/genai';
import { CAREER_COACH_SYSTEM_PROMPT, CAREER_REPORT_USER_PROMPT } from './prompts';
import { careerReportSchema, type CareerReport } from './report-schema';
import type { AssessmentInput } from '@/lib/validation/assessment';

const CAREER_REPORT_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    summary: { type: 'string' },
    readinessScore: { type: 'integer', minimum: 0, maximum: 100 },
    scoreExplanation: { type: 'string' },
    careerMatches: {
      type: 'array',
      minItems: 1,
      maxItems: 4,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          role: { type: 'string' },
          fitScore: { type: 'integer', minimum: 0, maximum: 100 },
          whyItFits: { type: 'string' },
          watchouts: { type: 'array', items: { type: 'string' } },
        },
        required: ['role', 'fitScore', 'whyItFits', 'watchouts'],
      },
    },
    transferableSkills: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          skill: { type: 'string' },
          evidence: { type: 'string' },
          relevance: { type: 'string' },
        },
        required: ['skill', 'evidence', 'relevance'],
      },
    },
    skillGaps: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          skill: { type: 'string' },
          priority: { type: 'string', enum: ['high', 'medium', 'low'] },
          whyItMatters: { type: 'string' },
          suggestedPractice: { type: 'string' },
        },
        required: ['skill', 'priority', 'whyItMatters', 'suggestedPractice'],
      },
    },
    roadmap: {
      type: 'array',
      minItems: 3,
      maxItems: 6,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          phase: { type: 'string' },
          timeframe: { type: 'string' },
          objectives: { type: 'array', items: { type: 'string' } },
          deliverables: { type: 'array', items: { type: 'string' } },
        },
        required: ['phase', 'timeframe', 'objectives', 'deliverables'],
      },
    },
    projectIdeas: {
      type: 'array',
      minItems: 2,
      maxItems: 5,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          title: { type: 'string' },
          problem: { type: 'string' },
          deliverable: { type: 'string' },
          skillsDemonstrated: { type: 'array', items: { type: 'string' } },
        },
        required: ['title', 'problem', 'deliverable', 'skillsDemonstrated'],
      },
    },
    nextActions: { type: 'array', minItems: 3, maxItems: 7, items: { type: 'string' } },
    assumptions: { type: 'array', items: { type: 'string' } },
    disclaimer: { type: 'string' },
  },
  required: [
    'summary',
    'readinessScore',
    'scoreExplanation',
    'careerMatches',
    'transferableSkills',
    'skillGaps',
    'roadmap',
    'projectIdeas',
    'nextActions',
    'assumptions',
    'disclaimer',
  ],
};

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

async function generateWithModel(
  client: GoogleGenAI,
  model: string,
  profile: AssessmentInput
): Promise<string | undefined> {
  try {
    const interaction = await client.interactions.create({
      model,
      input: CAREER_REPORT_USER_PROMPT(profile),
      system_instruction: CAREER_COACH_SYSTEM_PROMPT,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: CAREER_REPORT_JSON_SCHEMA,
      },
    });
    if (interaction.output_text) return interaction.output_text;
  } catch {
    // Fallback to standard generateContent if interactions API is unavailable for the selected model
  }

  const response = await client.models.generateContent({
    model,
    contents: CAREER_REPORT_USER_PROMPT(profile),
    config: {
      systemInstruction: CAREER_COACH_SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      responseJsonSchema: CAREER_REPORT_JSON_SCHEMA,
    },
  });
  return response.text;
}

export async function generateCareerReport(profile: AssessmentInput): Promise<CareerReport> {
  const apiKey = process.env.GEMINI_API_KEY;
  const primaryModel = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  if (!apiKey) throw new Error('AI provider is not configured. Add GEMINI_API_KEY.');
  const client = new GoogleGenAI({ apiKey });

  const candidateModels = Array.from(new Set([primaryModel, 'gemini-3.5-flash-lite', 'gemini-3.5-flash']));
  let lastError: unknown;

  for (const model of candidateModels) {
    try {
      const output = await generateWithModel(client, model, profile);
      if (output) {
        return careerReportSchema.parse(JSON.parse(extractJsonText(output)));
      }
      lastError = new Error('The AI provider returned an empty response.');
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Failed to generate career report.');
}
