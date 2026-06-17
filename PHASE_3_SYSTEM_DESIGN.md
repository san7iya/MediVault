# PHASE 3 — System Design & Architecture
## Medi-Vault Intelligent Medical Records Analyzer

---

## Overview

This phase translates the concepts learned in Phase 2 into a concrete system architecture. You will understand:
- How components interact
- How data flows through the system
- API contracts
- Failure modes and reliability strategies

---

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React + Vite)                  │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────┐   │
│  │ Upload Docs      │  │ Chat Interface   │  │ View Sources │   │
│  │ (JPG, PDF)       │  │ (Ask Questions)  │  │ (Citations)  │   │
│  └──────────────────┘  └──────────────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                                  │
                        ┌─────────┴─────────┐
                        │                   │
                    ┌───▼────┐         ┌────▼────┐
                    │ Upload  │         │  Query  │
                    │ Endpoint│         │Endpoint │
                    └────┬────┘         └────┬────┘
                         │                   │
┌────────────────────────┴───────────────────┴────────────────────┐
│                    Backend (Node.js/Express)                     │
│                                                                   │
│  ┌──────────────────┐    ┌──────────────────┐                   │
│  │ OCR Pipeline     │    │  RAG Pipeline    │                   │
│  │ • Azure Vision   │    │ • Retrieval      │                   │
│  │ • Text Cleaning  │    │ • Prompt Build   │                   │
│  │ • Chunking       │    │ • LLM Call       │                   │
│  │ • Embedding      │    │ • Citation Attach│                   │
│  └──────────────────┘    └──────────────────┘                   │
│           │                      │                               │
│           └──────────┬───────────┘                               │
│                      │                                           │
│  ┌───────────────────▼────────────────────┐                     │
│  │   Data & Storage Layer                 │                     │
│  │  ┌──────────────┐  ┌─────────────────┐ │                     │
│  │  │ Chroma DB    │  │ File Upload Dir │ │                     │
│  │  │ (Vector DB)  │  │ (/uploads/)     │ │                     │
│  │  └──────────────┘  └─────────────────┘ │                     │
│  └────────────────────────────────────────┘                     │
└────────────────────────────────────────────────────────────────┘
                         │
                ┌────────┴────────┐
                │                 │
          ┌─────▼────┐      ┌─────▼────────┐
          │  Azure   │      │  Azure       │
          │  Vision  │      │  OpenAI      │
          │   API    │      │   (GPT+Emb)  │
          └──────────┘      └──────────────┘
```

### Key Layers

1. **Frontend**: React + Vite, handles document upload and query interface
2. **Backend**: Node.js/Express, orchestrates OCR, chunking, embedding, retrieval, RAG
3. **Storage**: Local Chroma DB (persistent), file uploads directory
4. **Cloud APIs**: Azure Vision (OCR), Azure OpenAI (embeddings + GPT-4o)

---

## 2. Component Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND COMPONENTS                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ API Controllers (Express Routes)                         │   │
│  │  • POST /api/upload            (file upload)            │   │
│  │  • POST /api/query             (ask question)           │   │
│  │  • GET  /api/documents         (list uploaded docs)     │   │
│  │  • GET  /api/documents/:id     (get doc metadata)       │   │
│  │  • DELETE /api/documents/:id   (remove doc)             │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                  │                               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Service Layer (Business Logic)                          │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐   │   │
│  │  │ OCRService   │  │ ChunkService │  │EmbedService │   │   │
│  │  │              │  │              │  │             │   │   │
│  │  │ • callAzure  │  │ • split()    │  │ • embed()   │   │   │
│  │  │   Vision()   │  │ • validate() │  │ • batch()   │   │   │
│  │  │ • parseJSON()│  │              │  │             │   │   │
│  │  └──────────────┘  └──────────────┘  └─────────────┘   │   │
│  │                                                         │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐   │   │
│  │  │ ChromaService│  │ RetrieverSvc │  │  RAGService │   │   │
│  │  │              │  │              │  │             │   │   │
│  │  │ • upsert()   │  │ • retrieve() │  │ • buildProm │   │   │
│  │  │ • query()    │  │ • rank()     │  │   pt()      │   │   │
│  │  │ • delete()   │  │ • rerank()   │  │ • callLLM() │   │   │
│  │  └──────────────┘  └──────────────┘  └─────────────┘   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                  │                               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Data Access Layer (Database & Storage)                  │   │
│  │  • ChromaDB (vector store)                              │   │
│  │  • File System (OCR results, chunk cache)               │   │
│  │  • Session/State (in-memory or Redis)                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Inputs | Outputs | Key Methods |
|-----------|--------|---------|------------|
| **OCRService** | File (JPG/PNG/PDF) | OCR JSON, text, confidence | `callAzureVision()`, `parseResponse()`, `filterByConfidence()` |
| **ChunkService** | OCR text | Chunks (array) | `recursiveSplit()`, `validateChunks()` |
| **EmbedService** | Chunks, query text | Vectors (embeddings) | `embedText()`, `batchEmbed()` |
| **ChromaService** | Vectors, metadata | Stored in DB | `upsert()`, `query()`, `delete()` |
| **RetrieverService** | Query vector, threshold | Top-k chunks | `retrieve()`, `rank()`, `decideRerank()` |
| **RAGService** | Chunks, query, LLM | Answer with citations | `buildPrompt()`, `callLLM()`, `attachCitations()` |

---

## 3. Data Flow Diagrams

### 3.1 Document Upload & Indexing Flow

```
User                Backend                 Azure              Chroma
 │                     │                      │                 │
 │  POST /upload ──────>│                      │                 │
 │   (file)             │                      │                 │
 │                      │  POST /readImage ───>│                 │
 │                      │  (async)              │                 │
 │                      │  <──── jobId ────────│                 │
 │                      │                      │                 │
 │    [show spinner]    │  Poll /readOperation │                 │
 │                      │  (until succeeded) ──>│                 │
 │                      │                      │                 │
 │                      │<── text + confidence ─│                 │
 │                      │                      │                 │
 │                      │ Clean + Chunk        │                 │
 │                      │                      │                 │
 │                      │ [chunks]             │                 │
 │                      │                      │                 │
 │                      │ Batch embed calls ──>│                 │
 │                      │ (32 texts at a time) │                 │
 │                      │                      │                 │
 │                      │<── embeddings ───────│                 │
 │                      │                      │                 │
 │                      │ Upsert to Chroma ────────────────────>│
 │                      │ {id, vector, metadata}                 │
 │                      │                      │                 │
 │<─ { success, count }─│                      │                 │
```

**Key Points**:
- Upload is async; OCR job is long-running
- Chunking happens locally after OCR text is retrieved
- Embedding is batched for efficiency
- Chroma stores vectors + metadata (filename, page, confidence, chunk text)

### 3.2 User Query & Answer Flow

```
User                Backend                 Chroma             Azure
 │                     │                      │                  │
 │ POST /query ────────>│                      │                  │
 │ {question}          │                      │                  │
 │                      │ Embed query ─────────────────────────>│
 │                      │                      │                  │
 │                      │<────── vector ───────────────────────│
 │                      │                      │                  │
 │                      │ Search Chroma ──────>│                  │
 │                      │ (cosine similarity)  │                  │
 │                      │                      │                  │
 │                      │<─ top-k chunks + meta ─                │
 │                      │                      │                  │
 │                      │ Check thresholds     │                  │
 │                      │ (decide rerank?)     │                  │
 │                      │                      │                  │
 │                      │ If uncertain: rerank │                  │
 │                      │ (optional)           │                  │
 │                      │                      │                  │
 │                      │ Build RAG prompt ────────────────────>│
 │                      │ (system + chunks +   │                  │
 │                      │  question)           │                  │
 │                      │                      │                  │
 │                      │<─── LLM response ────────────────────│
 │                      │                      │                  │
 │                      │ Attach citations     │                  │
 │                      │ (from chunk metadata)│                  │
 │                      │                      │                  │
 │<── {answer, sources} ─                      │                  │
```

**Key Points**:
- Query is embedded using same model as chunks
- Retrieval returns top-k chunks + full metadata
- Thresholds determine if reranking is needed
- Prompt includes system instruction + chunks + question
- Citations are attached from retrieved chunk metadata

---

## 4. Sequence Diagrams

### 4.1 Upload Workflow

```
User           Frontend         Backend            Azure Vision       Chroma
 │                │                │                     │             │
 │ Select file    │                │                     │             │
 ├───────────────>│                │                     │             │
 │                │ FormData       │                     │             │
 │                │ (multipart)    │                     │             │
 │                ├───────────────>│                     │             │
 │                │ show spinner   │ POST /readImage    │             │
 │                │                ├────────────────────>│             │
 │                │                │ returns jobId      │             │
 │                │                │<────────────────────│             │
 │                │                │ (async processing) │             │
 │                │                │                     │             │
 │                │                │ Loop: Poll until done
 │                │                │ GET /readOperation │             │
 │                │                ├────────────────────>│             │
 │                │                │status=processing   │             │
 │                │                │<────────────────────│             │
 │                │                │                     │             │
 │                │                │ (after ~5-30s)     │             │
 │                │                │ GET /readOperation │             │
 │                │                ├────────────────────>│             │
 │                │                │status=succeeded    │             │
 │                │                │result={lines:[...]}│             │
 │                │                │<────────────────────│             │
 │                │                │                     │             │
 │                │                │ Parse + Clean text │             │
 │                │                │ Split into chunks  │             │
 │                │                │ Batch embed chunks │             │
 │                │                ├────────────────────>│ (embeddings)
 │                │                │                     │<────────────│
 │                │                │ Upsert to Chroma   │             │
 │                │                ├─────────────────────────────────>│
 │                │                │ {id, vector, meta} │             │
 │                │                │                     │ stored      │
 │                │ hide spinner   │                     │             │
 │                │<────ack────────│                     │             │
 │<──success msg──│                │                     │             │
```

### 4.2 Query Workflow

```
User           Frontend         Backend           Azure OpenAI       Chroma
 │                │                │                    │              │
 │ Type question  │                │                    │              │
 ├───────────────>│                │                    │              │
 │ "Is iron low?" │ POST /query    │                    │              │
 │                ├───────────────>│                    │              │
 │                │ show spinner   │ Embed query ──────────────────────>
 │                │                │ (Azure Embeddings) │              │
 │                │                │ returns vector     │              │
 │                │                │<─────────────────────────────────│
 │                │                │                    │              │
 │                │                │ Query Chroma cosine similarity    │
 │                │                ├──────────────────────────────────>│
 │                │                │ Search k=5         │              │
 │                │                │<──────────────────────────────────│
 │                │                │ [chunk1(0.89),     │              │
 │                │                │  chunk2(0.72),...]│              │
 │                │                │                    │              │
 │                │                │ Check scores:      │              │
 │                │                │ gap=0.17, top=0.89 │              │
 │                │                │ Decision: confident│              │
 │                │                │ (skip rerank)      │              │
 │                │                │                    │              │
 │                │                │ Build RAG prompt   │              │
 │                │                │ + system + chunks  │              │
 │                │                │ + question         │              │
 │                │                │ POST /completions  │              │
 │                │                ├──────────────────>│              │
 │                │                │ Chat API call      │              │
 │                │                │<──────────────────│              │
 │                │                │ {content: "Your   │              │
 │                │                │  iron is low..."}  │              │
 │                │                │                    │              │
 │                │                │ Attach citations   │              │
 │                │                │ [Source: Lab...]   │              │
 │                │                │                    │              │
 │                │ hide spinner   │                    │              │
 │                │<──answer + cit──                    │              │
 │<──display──────│                │                    │              │
```

---

## 5. API Endpoints

### Document Management

```
POST /api/documents
- Upload a file (multipart/form-data)
- Body: { file: File }
- Response: { 
    success: boolean, 
    documentId: string, 
    filename: string,
    uploadedAt: ISO8601,
    chunks: number
  }
- Errors: 400 (file invalid), 413 (too large), 500 (OCR/embed failed)

GET /api/documents
- List all uploaded documents
- Query params: { skip?: number, limit?: number }
- Response: {
    documents: [{
      id: string,
      filename: string,
      uploadedAt: ISO8601,
      chunkCount: number,
      ocrConfidence: number (avg)
    }],
    total: number
  }

GET /api/documents/:id
- Get metadata for a specific document
- Response: {
    id: string,
    filename: string,
    uploadedAt: ISO8601,
    chunks: [{
      id: string,
      text: string,
      confidence: number,
      page: number
    }]
  }

DELETE /api/documents/:id
- Remove document and all its chunks
- Response: { success: boolean }
```

### Query & Retrieval

```
POST /api/query
- Ask a question about medical records
- Body: {
    question: string,
    documentIds?: string[], // filter to specific docs
    topK?: number,          // default 5
    temperature?: number,   // default 0.2
    rerank?: boolean        // default auto-decide
  }
- Response: {
    answer: string,
    citations: [{
      documentId: string,
      filename: string,
      chunkId: string,
      page: number,
      confidence: number,
      chunkText: string
    }],
    retrievalDebug?: {
      topScores: number[],
      rerankUsed: boolean,
      threshold: number
    }
  }
- Errors: 400 (invalid input), 404 (no relevant docs), 500 (LLM error)

POST /api/retrieve
- Retrieve chunks without calling LLM (for debugging)
- Body: { query: string, topK?: number }
- Response: {
    chunks: [{
      id: string,
      text: string,
      similarity: number,
      filename: string,
      page: number,
      confidence: number
    }]
  }
```

### System

```
GET /api/health
- Health check
- Response: { status: "ok", timestamp: ISO8601 }

GET /api/config
- Get system configuration (read-only)
- Response: {
    models: {
      embedding: string,
      llm: string,
      temperature: number
    },
    retrieval: {
      topK: number,
      threshold: number,
      gapThreshold: number
    }
  }
```

---

## 6. Data Models

### Database Schema (Chroma)

```
Collection: "medical_documents"

Stored Entry:
{
  id: "doc1_chunk5",              // unique across all docs
  vector: [float x 384],          // embedding
  metadata: {
    documentId: "doc1",
    filename: "Lab_Report.pdf",
    page: 2,
    chunkIndex: 5,
    chunkText: "Hemoglobin 14.5 g/dL...",
    confidence: 0.95,              // OCR confidence
    uploadedAt: "2024-06-17T10:30:00Z"
  }
}
```

### Internal Data Structures

```
// Document metadata (stored in memory or file system)
Document {
  id: string (UUID)
  filename: string
  uploadedAt: ISO8601
  ocrResults: OCRResult
  chunks: Chunk[]
  status: "uploading" | "processing" | "indexed" | "failed"
  error?: string
}

OCRResult {
  rawText: string
  pages: Page[]
  confidence: number (average)
}

Page {
  pageNumber: number
  text: string
  lines: OCRLine[]
}

OCRLine {
  text: string
  confidence: number
}

Chunk {
  id: string (UUID)
  documentId: string
  chunkIndex: number
  text: string
  tokens: number
  embedding: float[] (lazy-loaded)
}

RetrievalResult {
  chunkId: string
  similarity: number
  documentId: string
  text: string
  page: number
  confidence: number
  filename: string
}

RAGAnswer {
  answer: string
  citations: Citation[]
  retrievalDebug?: {
    topScores: number[]
    rerankUsed: boolean
  }
}

Citation {
  documentId: string
  filename: string
  chunkId: string
  page: number
  confidence: number
  chunkText: string
}
```

---

## 7. Scalability & Failure Modes

### Scalability Constraints

| Component | Limit | Mitigation |
|-----------|-------|----------|
| Chroma DB (local) | ~1M vectors | Switch to Pinecone or Weaviate for >1M |
| File upload | <50 MB | Validate size on frontend + backend |
| OCR latency | 30–120s per doc | Queue jobs, show progress, handle timeouts |
| Embedding batch | 2048 tokens per request | Batch in groups of 32 texts |
| LLM context | 8K tokens (gpt-35-turbo) | Limit retrieved chunks to ~4K tokens |
| Concurrent queries | N (depends on LLM quota) | Implement request queuing, rate limiting |

### Failure Modes & Recovery

```
┌─────────────────────┬──────────────────┬─────────────────────┐
│ Failure Mode        │ Detection         │ Recovery            │
├─────────────────────┼──────────────────┼─────────────────────┤
│ OCR timeout (>60s)  │ Poll timeout     │ Retry 3x with       │
│                     │                  │ exponential backoff  │
├─────────────────────┼──────────────────┼─────────────────────┤
│ Malformed OCR text  │ Confidence <0.5  │ Flag for manual      │
│ (blurry image)      │ OR empty         │ review, skip embed   │
├─────────────────────┼──────────────────┼─────────────────────┤
│ Embedding quota     │ 429 Too Many     │ Queue requests,      │
│ exceeded            │ Requests         │ throttle to 10 req/s │
├─────────────────────┼──────────────────┼─────────────────────┤
│ Chroma upsert fail  │ Write error      │ Retry, then log;     │
│                     │                  │ mark doc as failed   │
├─────────────────────┼──────────────────┼─────────────────────┤
│ LLM error (500)     │ API error        │ Retry 2x, return     │
│                     │                  │ error to user        │
├─────────────────────┼──────────────────┼─────────────────────┤
│ No relevant chunks  │ No chunks        │ Return friendly      │
│ found               │ above threshold  │ message: "No match"  │
├─────────────────────┼──────────────────┼─────────────────────┤
│ Citation mismatch   │ LLM cites        │ Replace with         │
│ (hallucinated src)  │ non-existent ID  │ verified chunk ID or │
│                     │                  │ remove claim         │
├─────────────────────┼──────────────────┼─────────────────────┤
│ Chroma persistence  │ DB corruption    │ Backup daily;        │
│ corruption          │ OR read error    │ restore from backup  │
│                     │                  │ or rebuild from docs │
└─────────────────────┴──────────────────┴─────────────────────┘
```

### Reliability Best Practices

1. **Timeouts**: Set on all Azure API calls (30–60s depending on operation)
2. **Retries**: Exponential backoff (2s, 4s, 8s) for transient errors
3. **Logging**: Log all API calls, errors, and latencies
4. **Monitoring**: Track success rate, latency, quota usage
5. **Backups**: Daily backup of Chroma DB and uploaded files
6. **Graceful degradation**: If reranking fails, use retrieval results as-is
7. **User feedback**: Show upload progress, retrieval latency, error messages
8. **Testing**: Test with intentional failures (timeout, malformed OCR, quota exceeded)

---

## 8. Deployment Architecture

### Development Environment

```
Local Machine
├── Frontend: npm run dev (Vite dev server on localhost:5173)
├── Backend: npm run dev (Express on localhost:3000)
├── Chroma: Local persistent DB at ./chroma_db/
├── Uploads: Local directory at ./uploads/
└── .env file with Azure credentials
```

### Production Deployment (Optional)

```
Cloud (Azure App Service or Container Apps)
├── Frontend: Static host (Azure Static Web Apps or Blob Storage + CDN)
├── Backend: App Service or Container Apps
├── Chroma: Persistent volume or Postgres + pgvector
├── File storage: Azure Blob Storage
└── Secrets: Azure Key Vault
```

---

## 9. Security Considerations

### Data Privacy

- **Medical data**: Encrypted in transit (HTTPS) and at rest (if on cloud)
- **Azure handling**: Confirm Azure complies with HIPAA (it does)
- **Local storage**: Keep credentials in `.env`, never commit to git
- **Chroma DB**: No built-in encryption; consider adding layer-level encryption for production

### API Security

- Validate file size and type on backend
- Sanitize file names and user inputs
- Rate limit upload and query endpoints (e.g., 10 req/min per user)
- Add authentication if multi-user (JWT or OAuth)
- Log all uploads and queries for audit trail

### Error Handling

- Never expose Azure API keys in error messages
- Log errors server-side; return generic messages to client
- Validate all responses from external APIs before using

---

## 10. Testing Strategy

### Unit Tests

- Test chunking logic with various text lengths
- Test embedding batching logic
- Test retrieval scoring and threshold logic
- Test prompt building logic

### Integration Tests

- Test full upload pipeline (upload → OCR → chunk → embed → store)
- Test full query pipeline (query → embed → retrieve → rank → RAG → answer)
- Test citation attachment and verification

### End-to-End Tests

- Upload a sample PDF
- Query for facts known to be in the PDF
- Verify answer is correct and citations match

### Error Handling Tests

- Simulate OCR timeout
- Simulate OCR with low confidence
- Simulate LLM error
- Simulate no chunks found
- Verify user-friendly error messages

---

## 11. Database Schema & Indexes

### Chroma Collection Structure

```
Collection: "medical_documents"

Vector Indexing (automatic):
- HNSW (Hierarchical Navigable Small World)
- Distance metric: cosine
- Automatically indexed on upsert

Metadata Filtering (optional):
- Index on documentId for efficient filtering
- Index on filename for search
- Confidence can be used for filtering (confidence > 0.7)

Query Strategy:
- Search by similarity (default): cosine(query_vector, chunk_vector)
- Filter by documentId: {"documentId": "doc1"}
- Combine: search + filter_by_confidence + filter_by_documentId
```

---

## Interview Questions for Phase 3

1. **"How would you handle a spike in upload volume?"**
   - Queue jobs, limit concurrent OCR calls, add retries with exponential backoff
   
2. **"Why use Chroma instead of a relational database?"**
   - Vector search requires nearest-neighbor efficiency; SQL databases lack native support
   
3. **"What happens if the LLM returns a citation that doesn't exist?"**
   - That is a citation hallucination; prevent with metadata in prompt, verify against chunk IDs, replace with verified source or remove claim
   
4. **"How do you prevent medical records from being leaked?"**
   - HTTPS encryption, credentials in Key Vault, validate file types, audit logging, comply with HIPAA
   
5. **"What's your scaling plan if you go from 100 docs to 10,000 docs?"**
   - Switch Chroma to cloud (Pinecone), use object storage (Azure Blob), cache frequent queries, add request queuing

---

## Next Phase

Once you've understood the architecture, move to **PHASE 4 — Implementation Planning**.

In Phase 4, you will:
1. Break the project into milestones
2. Estimate effort and time
3. Identify dependencies
4. Create a detailed task breakdown
5. Prepare for coding

---

**End of PHASE 3**
