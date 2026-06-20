# Copilot Instructions for Medi-Vault

## Purpose
Use these instructions when contributing code, docs, or architecture changes for Medi-Vault.

## Core project identity
- Medi-Vault is a local, single-user RAG medical records analyzer.
- Stack: React + Vite frontend, Node.js + Express backend, local ChromaDB persistent vector store, Azure AI Vision OCR, Azure OpenAI embeddings + chat.
- LangChain is the orchestration layer for retrieval and prompt handling.
- This is not a cloud deployment project unless the user explicitly asks for it.

## What to assume
- Current status: OCR, chunking, embedding, retrieval, and citation pipelines are not yet fully implemented.
- `backend/package.json` includes `axios`, `chromadb`, `cors`, `dotenv`, `express`, `langchain`, and `multer`.
- `frontend/package.json` includes React, Vite, Tailwind, ESLint, and React plugin dependencies.
- `.env` is ignored and contains Azure secrets and endpoint configuration.
- `./chroma_db/` is the intended persistent vector database location.
- `uploads/` is the file upload storage location in the repository root.

## Key guidance
- Preserve the architecture described in `PHASE_3_SYSTEM_DESIGN.md` and `PHASE_2_DOMAIN_AND_CONCEPTS.md`.
- Do not ask the same architecture questions again. The stack and data flow are already defined.
- Avoid repeated discovery of the repository structure. Use this instruction file plus `docs/repository-map.md` as the source of truth.
- Implement new features by adding backend routes and services; do not replace the placeholder `frontend/src/App.jsx` app without first adding real UI components and routing.
- Keep new code modular: separate API controllers, service logic, and persistence helpers.
- Maintain medical answer grounding: answers must cite source chunks from Chroma metadata when producing responses.
- Do not hard-code secrets or Azure keys into source files.
- Keep code consistent with existing Node.js CommonJS backend style and React ES module frontend style.

## RAG Rules
- Store original document metadata with every chunk.
- Metadata must include source file, page number (if available), upload timestamp, and document type.
- Retrieval responses must preserve source attribution.
- Do not generate medical claims without retrieved supporting context.
- Prefer retrieval improvements over prompt engineering when accuracy issues occur.
- Chunk documents using RecursiveCharacterTextSplitter with approximately 500-character chunks unless requirements change.

## Implementation preferences
- Use the same embedding model for both indexing and querying: `text-embedding-3-small`.
- Keep ChromaDB persistent and local; do not replace it with an in-memory store unless explicitly needed for an experiment.
- Use Azure Vision API for OCR, not local OCR tools, unless the user asks for an alternative.
- Use explicit threshold and reranking logic for retrieval in the backend service.
- Add or update docs whenever significant architecture, API, or flow changes are made.
- Before creating new files, search for an existing implementation, utility, service, route, or helper that already solves the problem. Prefer extending existing code over creating parallel implementations.

## Avoid
- Repeating architecture discovery or asking for info already present in docs.
- Designing a cloud-first deployment without user direction.
- Changing the stack to a different language/framework without explicit user approval.
- Leaving the frontend as a placeholder while implementing backend-only features; both should be integrated.
- Adding tests only after the feature design is approved, but note that tests are currently missing and should be added as part of implementation planning.

## Future agent behavior
- First consult `docs/project-status.md`, `docs/repository-map.md`, and `PHASE_3_SYSTEM_DESIGN.md` before touching code.
- Always update the docs when adding endpoints, services, or architectural changes.
- Update `docs/project-status.md` whenever a major milestone is completed.
- When asked about project status, report that current implementation is a skeleton with phase docs and has not yet implemented the full OCR/RAG pipeline.

## Workflow Rules
- Before implementing a feature, identify which existing files should be modified.
- Prefer modifying existing files over creating new abstractions.
- Explain why a new file is needed before creating it.
- When proposing architecture changes, reference the existing architecture first.

## Retrieval Priorities
- Improve retrieval quality before modifying prompts.
- Prefer metadata filtering and reranking over larger prompts.
- Retrieval failures should be investigated before adjusting LLM behavior.

## Context Usage
- Do not reread large documentation files unless the task explicitly requires them.
- Use this instruction file and repository-map.md as the primary onboarding sources.

## Response Expectations
- When implementing a feature, list the files being modified before writing code.
- When proposing changes, explain why the change fits the existing architecture.
- When a task depends on a missing component, identify the dependency before implementing.

## Mandatory Deliverables
- Support .pdf, .jpg, and .png uploads.
- Support source citation display.
- Ensure documents persist across server restarts.
- If information is not found in retrieved context, the assistant must state that it is not present in the records.

## LangChain Requirements
- Use LangChain.js as the orchestration layer.
- Use RecursiveCharacterTextSplitter for chunking unless a documented alternative is approved.
- Keep OCR, chunking, embedding, retrieval, and prompt-chain logic modular.
- Do not bypass LangChain abstractions without a documented reason.