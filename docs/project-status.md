# Medi-Vault Project Status

## Project Overview
Medi-Vault is a local, single-user retrieval-augmented generation (RAG) system for medical records. It is designed to ingest scanned documents and images, use Azure Vision OCR to extract text, store semantic vectors in ChromaDB, and answer user questions with Azure OpenAI chat while preserving citation provenance.

## Architecture Decisions
- Frontend: React + Vite.
- Backend: Node.js + Express.
- OCR: Azure Vision API.
- Embeddings + chat: Azure OpenAI.
- Orchestration: LangChain.js.
- Vector store: local ChromaDB persistent directory (`./chroma_db/`).
- Workflow: upload → OCR → chunking → embedding → Chroma indexing → retrieval → prompt construction → LLM answer.
- Chunking: LangChain RecursiveCharacterTextSplitter (target ~500 character chunks, subject to tuning during implementation).
- Citation metadata is a first-class requirement and must be preserved throughout ingestion, storage, retrieval, and answer generation.
- Keep secrets in `.env` and do not hard-code Azure keys.
- Maintain medical grounding through source metadata and citations.

## Completed
- Basic repo scaffolding for frontend and backend.
- Root Express server in `backend/server.js` with CORS and JSON body parsing.
- Starter React/Vite frontend placeholder in `frontend/src/App.jsx`.
- Dependency manifests for backend and frontend.
- Phase documentation in `PHASE_2_DOMAIN_AND_CONCEPTS.md` and `PHASE_3_SYSTEM_DESIGN.md`.
- Persistent docs for repository map, agent playbook, AI reflections, and project status.

## In Progress
- Architecture and system design documentation are drafted but not fully implemented.
- Project memory docs are created to reduce repeated discovery.
- Backend API contract design exists in docs, but routes are not yet coded.

## Not Started
- File upload endpoint and upload UI.
- Azure Vision OCR integration.
- Text chunking and recursive splitting logic.
- Embedding creation using `text-embedding-3-small`.
- ChromaDB indexing and search integration.
- Query endpoint and retrieval pipeline.
- LLM prompt assembly and answer citation.
- Any tests or validation harness.
 - Azure endpoint connectivity verification script.

## Current Priorities
1. Backend folder structure and API contract.
2. Upload endpoint and file storage.
3. Azure Vision OCR integration.
4. Chunking using RecursiveCharacterTextSplitter.
5. Embedding generation using text-embedding-3-small.
6. ChromaDB persistence and retrieval.
7. Query endpoint.
8. LLM response generation with citations.
9. Frontend upload and chat integration.
10. Testing and validation.

## Known Constraints
- The project must remain local-first and not assume cloud deployment without explicit direction.
- Use Azure Vision and Azure OpenAI services; do not switch to local OCR or embedding models unless requested.
- Use ChromaDB local persistence rather than in-memory-only storage.
- Maintain Node.js CommonJS style in backend and ES module style in frontend.

## Dependencies
- Azure Vision API for OCR.
- Azure OpenAI for embeddings and chat.
- ChromaDB for vector storage.
- LangChain.js for chunking, retrieval orchestration, and prompt-chain construction.
- Backend: `axios`, `chromadb`, `cors`, `dotenv`, `express`, `langchain`, `multer`.
- Frontend: `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `eslint`, `tailwindcss`.

## Risks and Open Questions
- No existing implementation of Azure API integration or Chroma indexing.
- The placeholder frontend is not yet wired to any backend behavior.
- Chunking strategy, metadata schema, and source tracking decisions will directly impact retrieval quality and citation accuracy.
- User requirements may evolve around citation format, document metadata, and query handling.
 - OCR quality varies significantly for handwritten, blurry, or low-quality medical documents and may impact retrieval accuracy.
