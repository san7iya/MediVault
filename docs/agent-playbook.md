# Agent Playbook for Medi-Vault

## Purpose
This playbook tells future agents how to work in the Medi-Vault repository without repeating past discovery work.

## Source priority
1. Repository files (`backend/server.js`, `backend/package.json`, `frontend/package.json`, `frontend/src/App.jsx`, `.gitignore`, `PHASE_2_DOMAIN_AND_CONCEPTS.md`, `PHASE_3_SYSTEM_DESIGN.md`)
2. `docs/repository-map.md`
3. `PHASE_3_SYSTEM_DESIGN.md` and `PHASE_2_DOMAIN_AND_CONCEPTS.md`
4. Conversation-derived docs in `docs/ai-reflections.md`
5. Git history only for understanding repository maturity.

## What agents should do first
- Read `docs/repository-map.md` and `.github/copilot-instructions.md` before changing code.
- Confirm the current implementation state: backend is a minimal Express server; frontend is a React/Vite placeholder.
- Do not assume upload/query endpoints already exist.
- If implementing a feature, update documentation concurrently.

## What agents should not do
- Do not re-propose a different stack or rewrite the project in a new framework without explicit user authorization.
- Do not ask the user again for the stack, architecture, or core RAG pipeline if it is already defined.
- Do not add secrets to source code. Use `.env` and reference `.gitignore`.
- Do not perform cloud deployment planning unless the user requests it.

## Task workflow
1. Identify the target feature or bug from user instructions.
2. Validate whether the relevant file(s) exist and whether the feature is already partially implemented.
3. If a new route/service is needed, design the API contract first and document it in `PHASE_3_SYSTEM_DESIGN.md` or a new design note.
4. Implement the backend and frontend in parallel when the feature impacts both.
5. Update `docs/repository-map.md` and `docs/ai-reflections.md` for architectural or process changes.
6. If changes affect the project’s data flow, also update `.github/copilot-instructions.md`.

## How to handle repeated questions
- If the user asks about embeddings, thresholds, reranking, or citations again, refer them to `PHASE_2_DOMAIN_AND_CONCEPTS.md` and `docs/ai-reflections.md`.
- If the same architecture topic is being discussed again, note that it is already captured in `PHASE_3_SYSTEM_DESIGN.md`.
- Avoid re-explaining the entire RAG pipeline unless the user specifically asks for a refresher.

## Implementation style notes
- Maintain the existing backend style: CommonJS modules, plain Express app.
- Maintain the existing frontend style: React components using ES modules and Vite.
- Keep code small and incremental. Do not implement the whole system in one large change.
- Use named, explicit metadata fields when storing vector chunks in ChromaDB.
- Prefer stable, repeatable IDs for documents and chunk metadata.

## Project state reminder
- The repository is currently a skeleton with phase documentation and a starter UI.
- Major work remains on: file upload handling, OCR integration, text chunking, embedding creation, Chroma indexing, query retrieval, LLM prompt assembly, answer citation.
- Design and document new work before implementation.

## Useful rules from conversation context
- Use Azure Vision OCR first, then chunk text before embedding.
- Use the same embedding model for chunk and query generation.
- Store chunk metadata for provenance and source citations.
- Implement rerank logic only when retrieval confidence is low.
- Keep answers grounded by quoting chunk provenance data.
