/**
 * Technical proof: public repositories anyone can open and inspect.
 * Each entry was checked against the repository contents on VERIFIED_ON.
 * These are independent / academic engineering projects, not paid client work.
 */
import { VERIFIED_ON } from './research';

export interface Project {
  name: string;
  repo: string;
  kind: string;
  summary: string;
  stack: string[];
  evidence: string[]; // things a reviewer can check in the repo
  flagship?: boolean;
}

export const projectsVerifiedOn = VERIFIED_ON;

export const projects: Project[] = [
  {
    name: 'Agentic-OS',
    repo: 'https://github.com/thecrypticcontroller/Agentic-OS',
    kind: 'Experimental multi-agent research system',
    summary:
      'A manager routes each objective to a researcher or browser worker, uses free-first search and extraction providers with fallback, and records every run in a SQLite registry with retry support.',
    stack: ['Python 3.11', 'FastAPI', 'SQLite', 'MCP', 'pytest', 'GitHub Actions'],
    evidence: [
      '235 pytest test functions in tests/',
      'REST control plane: /v1/jobs, /v1/runs, /v1/runtime',
      'MCP server entry point (mcp_server.py)',
      'CI workflow with locked dependency check (uv lock --check)',
    ],
    flagship: true,
  },
  {
    name: 'ShadowTrace',
    repo: 'https://github.com/thecrypticcontroller/Final_Year_Project',
    kind: 'AI agent safety monitor · final-year project',
    summary:
      'Watches a multi-step agent trajectory and scores cumulative “drift” from the user’s task using embeddings, escalating only uncertain steps to an LLM judge.',
    stack: ['Python', 'FastAPI', 'Server-Sent Events', 'Embeddings', 'Ollama / NVIDIA NIM'],
    evidence: ['Live dashboard streamed over SSE', 'Calibration and experiment scripts in result/', 'Unit tests in tests/'],
  },
  {
    name: 'Question Summarizer',
    repo: 'https://github.com/thecrypticcontroller/question-summarizer',
    kind: 'Document intelligence service (beta)',
    summary:
      'Extracts and structures questions from PDFs (searchable and scanned), DOCX and images, with OCR fallback and diagnostics endpoints.',
    stack: ['Python', 'FastAPI', 'Tesseract OCR', 'Poppler', 'Docker'],
    evidence: ['11 test modules covering PDF tables, multi-column and scanned input', 'Dockerfile included'],
  },
  {
    name: 'GenomeVault',
    repo: 'https://github.com/thecrypticcontroller/Genome-Vault',
    kind: 'Security coursework project',
    summary:
      'A cryptographic framework demo for genetic-data consent: AES-256-GCM storage, RSA-signed consent tokens, searchable encryption and an append-only audit log.',
    stack: ['Flask', 'React', 'Vite', 'Tailwind CSS'],
    evidence: ['Backend and frontend source in one repository', 'Module-by-module design table in README'],
  },
];
