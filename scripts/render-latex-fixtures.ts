import { mkdirSync, writeFileSync } from 'node:fs';
import { buildLatexTemplates } from '../server/text';

const markdown = `# Sahil Tanna

+91 90224 22222 | sahiltanna7@gmail.com | linkedin.com/in/Sahiltanna7 | 1horizon-ai.com

## Education

### SVKM's NMIMS, Mumbai | B.Sc. in Data Science | 2023--2026
Mumbai, India

## Research & Projects

### Gemmatron: Reasoning in Lightweight LLMs | Google Tunix Hackathon | Nov 2025--Jan 2026
- Designed a 3-stage post-training curriculum using SFT, GRPO, and self-distillation on Gemma-2 2B to elicit transparent reasoning within a 20 hours/week TPU budget.
- Applied verifiable reward signals and multi-trajectory sampling; earned an Honorable Mention across a global $100K prize pool.

### Director's Cut: Autonomous Multi-Agent Video Editor | Anthropic MCP Hackathon | Dec 2025
- Architected a 5-agent pipeline spanning analysis, verification, edit planning, FFmpeg, and post-production, enabling natural-language video editing in 3--5 minutes.

### Hephaestus: 2D-to-3D Architectural Visualization | Google DeepMind Hackathon | Sep 2025
- Built a multimodal pipeline using Gemini spatial reasoning and procedural reconstruction for consistent panoramic interior renders.

## Work Experience

### Mindrift | AI Research Assistant - RLHF Specialist | Sep 2025--Present
- Designed high-complexity reasoning prompts and curated evaluation datasets for production AI systems.

### Trishoolin CineVision | Production Manager | Nov 2024--May 2025
- Led delivery across 100+ theatrical locations and managed 50+ cross-functional stakeholders under strict budget and timeline constraints.

## Technical Skills

**Languages:** Python, SQL, JavaScript, TypeScript
**AI & ML:** RLHF, RAG, SFT, GRPO, LoRA, Agentic Workflows, MCP
**Cloud & Tools:** GCP, Modal Labs, Docker, Git, FFmpeg, Three.js

## Achievements & Certifications

- **Y Combinator Startup School India:** Competitively selected for an application-only founder program.
- **Google BigQuery AI Challenge:** Built semantic CV-to-job matching with vector search and salary forecasting.`;

mkdirSync('tmp/pdfs', { recursive: true });
for (const template of buildLatexTemplates(markdown)) {
  writeFileSync(`tmp/pdfs/${template.id}.tex`, template.latex);
}
