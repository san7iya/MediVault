# AI Reflections for Medi-Vault

## What the project is solving
Medi-Vault is designed to turn medical document images and PDFs into searchable, explainable answers. The system should:
- OCR scanned medical records using Azure Vision
- Chunk and embed extracted text
- Store semantically searchable vectors in ChromaDB
- Answer user questions with Azure OpenAI chat
- Provide citations back to source document chunks

## Key design decisions
- Use Azure Vision for OCR because the conversation repeatedly prioritized accuracy and reliability over local OCR alternatives.
- Use Azure OpenAI embeddings and GPT because the project is explicitly built around Azure AI services.
- Use ChromaDB as the local persistent vector store, with a path such as `./chroma_db/`, because the repo and docs indicate ChromaDB was chosen for local vector search.
- Keep the architecture local-first; there is no evidence of a cloud deployment pipeline in the current repo.
- Maintain a clear RAG pipeline: OCR → text cleaning → chunking → embedding → retrieval → prompt generation → LLM answer.

## Repeated user questions and priorities
- Embeddings: the user asked repeatedly why embeddings are needed and why they must be consistent between chunks and queries.
- Batch size: the user asked about batch size tradeoffs for embedding and retrieval throughput.
- Latency vs throughput: the user focused on using efficient batch calls and avoiding unnecessary API calls.
- Persistence and idempotence: the user asked about deterministic IDs, storage persistence, and avoiding duplicate indexing.
- Retrieval thresholds: the user asked how to choose similarity thresholds and when reranking is necessary.
- Citation hallucinations: the user asked how to keep answers grounded and avoid GPT making up facts.

## Accepted approaches
- Use a persistent local vector store rather than in-memory-only storage.
- Attach metadata and source references to each chunk so citations can be constructed.
- Use chunk overlap and recursive splitting to preserve semantic coherence.
- Use LangChain-like service separation and explicit pipeline stages.
- Keep secrets out of source control and use `.env` for Azure configuration.
- Use React/Vite for frontend UI and Node/Express for backend API.

## Rejected or discouraged approaches
- Using plain keyword search instead of semantic embeddings for medical records.
- Mixing embedding models between indexing and query time.
- Building the entire system with a cloud deployment mindset when the current project is local.
- Overlooking API contracts and failing to document routes before coding.
- Leaving repeated architecture discovery in the workflow.

## Practical lessons from conversation context
- Document the architecture early in project memory so future work does not repeat the same discovery steps.
- Keep medical answers grounded by citing retrieved source chunks.
- Choose a single embedding model and use it consistently.
- Use a persistent `chroma_db` directory even during early development.
- Treat the frontend as a real application surface; the existing template is not the final UI.

## What is currently implemented
- A minimal Express backend skeleton at `backend/server.js`.
- A React/Vite frontend placeholder at `frontend/src/App.jsx`.
- Node and frontend dependencies configured in `backend/package.json` and `frontend/package.json`.
- Phase docs capturing domain knowledge and system design.
- `.env` and `node_modules` excluded via `.gitignore`.

## What still needs to be made permanent knowledge
- The RAG flow and user interaction model.
- The exact services and APIs to implement next: upload route, query route, Chroma upsert/query, Azure Vision OCR, Azure embeddings, LLM prompt construction, citation assembly.
- The user’s preference for avoiding repeated explanations and documentation-heavy handoffs.
