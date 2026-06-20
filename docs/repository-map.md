# Medi-Vault Repository Map

## Root
- `.gitignore` — ignores `node_modules`, `.env`, and generated directories.
- `README.md` — currently empty.
- `PHASE_2_DOMAIN_AND_CONCEPTS.md` — detailed conversation-derived domain knowledge and RAG architecture learning material.
- `PHASE_3_SYSTEM_DESIGN.md` — architecture and component design for the planned system.
- `uploads/` — intended storage location for uploaded documents.
- `chroma_db/` — intended persistent ChromaDB storage location.

## Backend
- `backend/package.json` — dependencies for the backend.
- `backend/package-lock.json` — installed backend package lock.
- `backend/server.js` — minimal Express server with CORS and JSON parsing.
- `backend/testConnection.js` — placeholder/empty file.

### Backend status
- The backend currently starts a basic `Express` server on port `5000` and returns a root endpoint response.
- No upload or query endpoints are implemented yet.
- No service classes, route controllers, or persistence helpers are present.

## Frontend
- `frontend/package.json` — React/Vite dependencies and scripts.
- `frontend/package-lock.json` — installed frontend package lock.
- `frontend/vite.config.js` — standard Vite React config.
- `frontend/eslint.config.js` — ESLint configuration for the frontend.
- `frontend/README.md` — generic React + Vite template README.
- `frontend/src/main.jsx` — app bootstrap entry point.
- `frontend/src/App.jsx` — placeholder React application UI.

### Frontend status
- The frontend is a starter template and does not yet include upload UI, query UI, or integration with backend APIs.
- No Tailwind-specific markup or actual Medi-Vault screens are implemented.

## Documentation and design
- `PHASE_2_DOMAIN_AND_CONCEPTS.md` — explains OCR, embeddings, ChromaDB, LangChain, retrieval, thresholding, and prompt design.
- `PHASE_3_SYSTEM_DESIGN.md` — contains high-level architecture diagrams, component responsibilities, and data flow descriptions.
- `docs/ai-reflections.md` — newly-created reflection notes capturing the project’s AI and design decisions.
- `docs/repository-map.md` — newly-created map of repository structure and current implementation state.
- `docs/agent-playbook.md` — newly-created guidelines for future AI agents working in this repository.

## Git history
- `185f160 first commit` — initial repository creation.
- `46e2422 Updated .gitignore` — current HEAD on `main` branch.
- No evidence of feature branches or extensive history.

## Important project details
- Local-first architecture is the current target.
- Azure AI services are chosen for OCR and embeddings.
- ChromaDB is the chosen local vector database.
- The frontend and backend are in separate folders and should be integrated through new API routes.
- The repository currently lacks tests, meaningful frontend screens, and application-specific backend logic.
