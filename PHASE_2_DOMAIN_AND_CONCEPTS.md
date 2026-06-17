# PHASE 2 — Domain & Concept Learning
## Medi-Vault Intelligent Medical Records Analyzer

---

## Learning Dependency Graph

This shows what to learn first, and what builds on previous knowledge:

```
Level 1 (Foundation):
├── OCR & Document Understanding
├── Azure Cloud Services Overview
└── Neural Networks & Embeddings (basics)

Level 2 (Core RAG Components):
├── Embeddings Deep Dive
├── Vector Databases (ChromaDB)
├── Chunking & Text Splitting
└── Retrieval Fundamentals

Level 3 (System Integration):
├── LangChain Framework
├── RAG Architecture
├── Prompt Engineering
└── Citations & Traceability

Level 4 (Implementation Details):
├── Azure Vision API
├── Azure Embeddings API
├── Azure Generative Models (GPT)
└── Error Handling & Reliability
```

**Recommendation:** Learn Level 1 → Level 2 → Level 3 → Level 4. You already have foundation knowledge; this guide completes Level 2–4.

---

# LEVEL 1: FOUNDATION (Basics)

## 1. OCR (Optical Character Recognition)

### What problem does it solve?
OCR converts images and scans into readable text. Without it, a JPG of a handwritten prescription is just pixels—the system cannot search or analyze it.

### Why it exists
Medical records come in many forms:
- Scanned PDFs (old lab reports)
- Photos of handwritten notes
- Printed prescriptions
- Printed discharge summaries

All of these are images to a computer. OCR reads the image and outputs text, making it searchable and machine-understandable.

### How it works (simple version)
1. Load image
2. Use pattern matching (neural networks trained on thousands of text images)
3. Recognize individual characters, words, or lines
4. Output structured text JSON with confidence scores

### Alternatives to OCR
- Manual data entry (slow, expensive)
- Template-based form extraction (only for structured forms)
- Manual review by humans (not scalable)

### Tradeoffs
| Aspect | OCR | Manual Entry | Template Extraction |
|--------|-----|--------------|-------------------|
| Speed | Fast | Slow | Medium |
| Accuracy | 85–95% | 99% | 95% (if template matches) |
| Cost | Cheap | Expensive | Moderate |
| Works for unstructured text | Yes | Yes | No |

### Real-world examples
- Google Lens: snap a photo, OCR extracts text
- Passport scanning: travel apps read passport text
- Receipt scanning: expense apps extract amounts and vendors
- Zelle/PayPal: scan checks for deposit

### How Medi-Vault uses it
- User uploads a JPG of a handwritten lab report
- System calls Azure Vision Read API
- Azure returns extracted text + confidence scores per word/line
- System stores the text and embeds it for search

### Interview question you should answer
*"Why is OCR the first step in a medical records system instead of searching images directly?"*

**Good answer:** "OCR converts images into searchable text. Without OCR, medical information remains locked in images—you cannot search for 'hemoglobin' if the value is only in a JPG. OCR enables downstream search, embedding, and analysis. The tradeoff is that OCR can be noisy, so we need post-processing and confidence filtering."

---

## 2. Azure Cloud Services Overview

### What problem does it solve?
Azure provides on-demand compute, storage, and AI services. You don't need to buy expensive servers or ML expertise; Azure handles the infrastructure.

### Why it exists
Building OCR, embeddings, and LLM systems from scratch is expensive. Azure provides:
- Pre-trained models
- Managed infrastructure (no server admin needed)
- Scalability (handles 1 or 1M requests)
- Security and compliance

### Key Azure services for Medi-Vault
- **Azure AI Vision**: OCR and image analysis
- **Azure OpenAI**: GPT-4o and embeddings
- **Azure Storage**: file upload storage
- **Key Vault**: secure credential storage

### Alternatives
- Open-source OCR (Tesseract): free but less accurate, you manage infrastructure
- Local embedding models (ONNX): free but require GPU, lower quality
- Open-source LLMs (Llama): free but less capable, require infrastructure
- Google Cloud or AWS: similar services, different pricing

### Tradeoffs
| Aspect | Azure | Open-source | Local models |
|--------|-------|------------|--------------|
| Accuracy | Highest | Medium | Lower |
| Cost | Per-call fees | Free software, infra cost | Infra cost |
| Maintenance | None | You manage | You manage |
| Scalability | Automatic | Manual | Limited by hardware |
| Privacy | Data sent to Azure | Local | Local |

### Real-world examples
- Healthcare providers using Azure for HIPAA-compliant AI
- Financial companies for document processing
- Government agencies for form reading

### How Medi-Vault uses it
- Azure Vision for OCR
- Azure Embeddings API to create vectors
- Azure OpenAI for chat responses

### Key concept: API-based thinking
When you use Azure, you don't write the OCR algorithm. You:
1. Call an API endpoint with your document
2. Azure processes it
3. You get JSON back with results

This is different from running code on your machine (local) vs. renting computation (cloud).

### Interview question
*"Why are you using Azure APIs instead of running open-source models locally?"*

**Good answer:** "Azure provides production-grade accuracy and reliability without infrastructure burden. For a healthcare application, accuracy is critical. Azure's OCR is 95%+ accurate on medical documents, whereas local Tesseract is ~80%. The tradeoff is cost and privacy (data sent to Azure), but for this intern project, Azure's pre-built services let me focus on the RAG architecture instead of model training."

---

## 3. Neural Networks & Embeddings (Basic Intuition)

### What problem does they solve?
Embeddings are the foundation of semantic search. They let the system find similar concepts even if words differ.

Example: "high cholesterol" and "elevated LDL" mean the same thing medically but have different words. Embeddings capture meaning, not just words.

### Why embeddings exist
Traditional keyword search fails:
- Query: "high cholesterol"
- Document contains: "elevated LDL levels"
- Keyword search: no match ✗
- Semantic search (embeddings): match ✓

### High-level intuition (simplified)
Think of embeddings as coordinates in space:
- Similar ideas are close together
- Different ideas are far apart

```
                Vector Space
        ┌─────────────────────┐
        │   "high chol"  ●    │
        │                     │
        │ ● "elevated LDL"    │
        │                     │
        │          ● "low iron"
        │                     │
        │         ● "symptoms" │
        └─────────────────────┘

Close = similar meaning
Far = different meaning
```

### How embeddings are created
1. Train a neural network on millions of text examples
2. The network learns to represent text as vectors
3. Vectors capture semantic meaning

You don't create embeddings manually; you call an API (Azure Embeddings) which runs the pre-trained model.

### Real-world examples
- Google Search: finds pages similar to your query (embeddings)
- YouTube recommendations: finds videos similar to ones you watched (embeddings)
- Spotify: finds songs similar to your taste (embeddings)

### How Medi-Vault uses it
- Chunk text is converted to embeddings (vectors)
- User query is converted to an embedding
- Cosine similarity finds chunks closest to the query

### Interview question
*"Why do we need embeddings? Why not just use keyword matching?"*

**Good answer:** "Keyword matching only finds exact word matches. Embeddings capture semantic meaning, so 'Is my cholesterol high?' matches 'Your LDL is elevated' even though the words are different. In healthcare, medical terminology is diverse, and embeddings enable accurate retrieval across synonyms and conceptual variations."

---

# LEVEL 2: CORE RAG COMPONENTS

## 4. Embeddings (Deep Dive)

### What is an embedding?
An embedding is a vector (array of numbers) that represents the meaning of text.

Example:
```
Text: "Hemoglobin 14.5 g/dL is normal"

Embedding (simplified, real embeddings are 384–1536 dimensions):
[0.12, -0.45, 0.78, 0.23, -0.15, ..., 0.99]
```

### Why these numbers capture meaning
Neural networks are trained on billions of text examples. During training, the network learns:
- Which words/concepts go together
- Which are synonyms
- Which are opposites
- Which are domain-specific

The network stores this knowledge in the embeddings.

### Embedding dimensions
- Small models: 384 dimensions
- Medium models: 768 dimensions
- Large models: 1536 dimensions

More dimensions = more expressive but slower and higher cost.

For Medi-Vault, Azure's `text-embedding-3-small` uses 384 dimensions.

### Similarity metric: Cosine Similarity
To compare two embeddings, use cosine similarity:

$$
\cos(\theta) = \frac{\vec{A} \cdot \vec{B}}{|\vec{A}| \cdot |\vec{B}|}
$$

Result ranges from -1 to 1:
- 1 = identical
- 0 = unrelated
- -1 = opposite

**Intuition:** How much do two vectors point in the same direction?

### Embedding models
- **Azure text-embedding-3-small**: Fast, good for medical text, 384 dims
- **text-embedding-3-large**: More accurate, slower, 1536 dims
- **OpenAI's text-embedding-ada-002**: Older, still good
- **Local models (ONNX)**: Free but lower quality

### Tradeoffs
| Aspect | Small | Large | Local |
|--------|-------|-------|-------|
| Speed | Fast | Slower | Fast (if GPU) |
| Accuracy | 90% | 95% | 75% |
| Cost | $0.02 per 1M tokens | $0.08 per 1M | Free |
| Privacy | Data to Azure | Data to Azure | Local |

### How to use in code (conceptual)
```
input_text = "Hemoglobin level is 14.5"
vector = embedding_api.embed(input_text)
# vector = [0.12, -0.45, ..., 0.99]

# Compare two texts
query_vector = embedding_api.embed("Is my blood normal?")
similarity = cosine_similarity(vector, query_vector)
# similarity ≈ 0.75 (related but not identical)
```

### Common pitfalls
- **Forget to normalize vectors**: Always normalize before cosine similarity
- **Mix embedding models**: Don't embed chunks with model A and queries with model B; use the same model
- **Embed too much**: Don't embed stopwords or noise; clean first
- **Embed too little**: Don't skip metadata; store embeddings with full chunk info

### How Medi-Vault uses embeddings
1. During indexing: each chunk of text → embedding → store in Chroma
2. During retrieval: query → embedding → search Chroma by cosine similarity
3. Find top-k most similar chunks
4. Pass to LLM for answer generation

### Interview question
*"Why do we use embeddings instead of exact keyword matching?"*

**Already answered above, but the follow-up:** *"What happens if you embed the query with a different model than the chunks?"*

**Good answer:** "The embeddings would be in different vector spaces, so cosine similarity would be meaningless. If chunks are embedded with `text-embedding-3-small` (384 dims), the query must also use `text-embedding-3-small`. Mixing models is a common bug."

---

## 5. Vector Databases (ChromaDB Deep Dive)

### What problem does it solve?
Storing and searching millions of embeddings efficiently. A regular database doesn't have built-in nearest-neighbor search.

### Why ChromaDB?
- **Local-first**: runs on your machine, no external service needed
- **Persistent**: saves to disk, survives restarts
- **Simple API**: easy to use with Python/Node
- **Built for ML**: optimized for embedding storage and similarity search

### Alternatives
- **Faiss** (Facebook): local, very fast, requires more manual setup
- **Pinecone**: cloud-hosted, automatic scaling, more expensive
- **Weaviate**: open-source, more features, steeper learning curve
- **Milvus**: distributed, for huge scale
- **Postgres with pgvector**: traditional DB with vector extension

### Tradeoffs
| Aspect | ChromaDB | Faiss | Pinecone | Postgres |
|--------|----------|-------|----------|----------|
| Setup | Easy | Medium | Very easy (cloud) | Medium |
| Cost | Free | Free | Paid | Free (but server cost) |
| Scale | Millions | Millions | Billions | Millions |
| Persistence | Built-in | Manual | Cloud | Built-in |
| Metadata support | Good | Limited | Good | Excellent |

### How ChromaDB works (simplified)
1. You create a collection (namespace for vectors)
2. You add vectors with metadata
3. You query by similarity
4. Chroma returns top-k results with metadata

```
Collection: "medical_documents"
├── ID: "doc1_chunk1", Vector: [0.1, -0.4, ...], Metadata: {filename, page, text}
├── ID: "doc1_chunk2", Vector: [0.2, 0.3, ...], Metadata: {...}
├── ID: "doc2_chunk1", Vector: [-0.1, 0.5, ...], Metadata: {...}
└── ...
```

### Persistent vs. In-Memory
- **Persistent**: ChromaDB saves to disk (default behavior with a path)
- **In-Memory**: ChromaDB keeps everything in RAM (fast but lost on restart)

For Medi-Vault, use persistent mode with path `./chroma_db/`.

### Key operations
```
# Create/load collection
collection = chroma_client.get_or_create_collection(
    name="medical_documents"
)

# Add vectors
collection.upsert(
    ids=["doc1_chunk1"],
    embeddings=[[0.1, -0.4, ...]],
    metadatas=[{
        "filename": "Lab_Report.pdf",
        "page": 2,
        "chunk_text": "Hemoglobin 14.5...",
        "confidence": 0.95
    }]
)

# Search
results = collection.query(
    query_embeddings=[[0.2, 0.3, ...]],
    n_results=5  # top-k
)
# Returns: ids, embeddings, distances (scores), metadatas
```

### Persistence in Medi-Vault
- Initialize Chroma with a persistent path at startup
- All upserts automatically save to disk
- On server restart, Chroma reloads the collection

### Interview question
*"Why use ChromaDB instead of a traditional SQL database?"*

**Good answer:** "SQL databases are optimized for exact matches and filtering. Vector search requires efficient nearest-neighbor search, which SQL databases don't support natively. ChromaDB is purpose-built for this: it uses indexing strategies (like HNSW) that make similarity search fast. For Medi-Vault, we could use Postgres with pgvector extension, but ChromaDB is simpler to set up and sufficient for local use."

---

## 6. Chunking & Text Splitting

### What problem does it solve?
Raw OCR text is often very long. Embeddings work better on smaller, focused pieces of text. Chunking breaks large text into manageable chunks.

### Why chunking is necessary
- **Embedding limits**: embedding models have input token limits (usually 512–2048 tokens)
- **Semantic coherence**: an embedding should represent one complete idea, not a hodge-podge
- **Retrieval precision**: small chunks are more targeted; retrieving a 10-word chunk is better than a 1000-word wall of text
- **Storage efficiency**: smaller chunks = fewer embeddings = less storage and faster search

### How chunking works
1. Split text by delimiter (newline, sentence, word)
2. Respect chunk size limit
3. Add overlap to preserve context at boundaries

Example:
```
Original text (600 chars):
"Hemoglobin level is 14.5 g/dL, which is normal. 
Iron level is 50 ug/dL, which is low. 
Ferritin is normal..."

Chunks (size=200, overlap=50):
Chunk 1: "Hemoglobin level is 14.5 g/dL, which is normal. Iron level is 50..."
Chunk 2: "Iron level is 50 ug/dL, which is low. Ferritin is normal..."
Chunk 3: "Ferritin is normal..."
```

### Chunking strategies
1. **Fixed-size chunking**: split every N characters
   - Pros: simple, predictable
   - Cons: may break sentences mid-word

2. **Recursive character splitting**: split by sentences, then paragraphs, then characters
   - Pros: respects structure, breaks at sentence boundaries
   - Cons: more complex logic
   - **Recommended for Medi-Vault**

3. **Token-based splitting**: split by token count (more accurate but requires tokenizer)
   - Pros: precise
   - Cons: slower

### Parameters
- **Chunk size**: 300–1000 characters (or 100–300 tokens)
- **Overlap**: 20–100 characters
  - Why overlap? If a key idea spans two chunks, overlap preserves context

For Medi-Vault:
- Use RecursiveCharacterTextSplitter (LangChain)
- Chunk size: ~500 characters
- Overlap: ~50 characters

### Real-world examples
- Search engines: split web pages into passages, index them individually
- Question-answering systems: split documents, retrieve relevant passages
- Book apps: split chapters into sections for faster search

### How Medi-Vault uses chunking
1. OCR returns long text from medical document
2. Clean the text (remove junk)
3. Split into chunks of ~500 chars with 50-char overlap
4. Embed each chunk
5. Store chunk + metadata in Chroma
6. On query: retrieve chunks, send to LLM

### Interview question
*"Why use overlap? Why not just concatenate chunks?"*

**Good answer:** "Overlap preserves context. Imagine a boundary between two chunks: Chunk 1 ends with 'The doctor recommended' and Chunk 2 starts with 'iron tablets.' Without overlap, a query about the doctor's recommendation might miss the connection. Overlap ensures that related ideas are not split across boundaries where they'd be lost."

---

## 7. Retrieval Fundamentals

### What problem does it solve?
From millions of chunks, quickly find the handful most relevant to the user's query.

### Why retrieval is critical
- **Time**: you don't send all embeddings to the LLM; only top-k
- **Cost**: fewer tokens to LLM = cheaper
- **Quality**: irrelevant context confuses the model; relevant context helps

### The retrieval pipeline
1. User enters query: "Is my iron normal?"
2. Embed query using same model as chunks
3. Search Chroma for most similar chunks (cosine similarity)
4. Return top-k with metadata
5. Use for prompt construction

### Key parameters (you've learned these)
- **k** (top-k): how many chunks to retrieve (typically 3–10)
- **Similarity threshold**: minimum score to consider a match
- **Score gap**: prefer big gaps between top-1 and top-2

### Failure modes in retrieval
- **Query out-of-domain**: user asks about something not in documents → no good match
- **Query ambiguous**: "Did I have an issue?" → multiple interpretations
- **Noisy chunks**: OCR errors make embeddings less meaningful
- **Low k**: might miss the right answer
- **High k**: brings in noise and confuses LLM

### How to debug retrieval
1. Run query, inspect top-k results
2. Check similarity scores
3. If top result is wrong, ask: is the query unclear? or is the chunk retrieval bad?
4. If chunks are missing, increase k or lower threshold

### How Medi-Vault uses retrieval
```
User query: "Is my iron low?"

1. Embed query
2. Search Chroma with top_k=5
3. Get results:
   - Chunk 1: "Iron 50 ug/dL (low)" [similarity: 0.89]
   - Chunk 2: "Ferritin normal" [similarity: 0.72]
   - Chunk 3: "Hemoglobin 14" [similarity: 0.65]
   - Chunk 4: "Doctor advised iron pills" [similarity: 0.61]
   - Chunk 5: "Fatigue noted" [similarity: 0.55]

4. Pass to LLM with query and chunks
5. LLM answers: "Your iron is low at 50 ug/dL [Source: Lab_Report]"
```

### Interview question
*"How do you know if retrieval is working well?"*

**Good answer:** "Test with known queries. Upload a document with a specific fact (e.g., 'Hemoglobin is 14.5'). Query for it. The chunk containing that fact should appear in top-3. If it doesn't, check: (1) is the query clear? (2) is the embedding model working? (3) should I increase k? (4) is OCR quality poor?"

---

# LEVEL 3: SYSTEM INTEGRATION

## 8. LangChain Framework

### What problem does it solve?
LangChain simplifies building RAG and LLM applications by providing pre-built components (embeddings, retrievers, prompt templates, chains).

Without LangChain, you'd write a lot of boilerplate. With LangChain, you compose reusable blocks.

### Why it exists
Building LLM apps involves:
- Embedding text
- Storing embeddings
- Retrieving for a query
- Formatting prompts
- Calling LLMs
- Chaining operations

Each of these is tedious to code from scratch. LangChain provides abstractions.

### Key concepts in LangChain
1. **LLMs**: wrappers around model APIs (Azure OpenAI, Anthropic, etc.)
2. **Retrievers**: fetch documents/chunks based on a query
3. **Prompt templates**: structured text with placeholders
4. **Chains**: combine multiple operations in sequence
5. **Memory**: maintain conversation history
6. **Agents**: autonomous decision-making (we won't use for Medi-Vault)

### Example LangChain flow (pseudocode)
```python
from langchain.embeddings import AzureOpenAIEmbeddings
from langchain.vectorstores import Chroma
from langchain.chat_models import AzureChatOpenAI
from langchain.chains import RetrievalQA

# 1. Embeddings
embeddings = AzureOpenAIEmbeddings(
    model="text-embedding-3-small",
    api_key=...,
    endpoint=...
)

# 2. Vector store
vectorstore = Chroma(
    collection_name="medical_docs",
    embedding_function=embeddings,
    persist_directory="./chroma_db"
)

# 3. Retriever
retriever = vectorstore.as_retriever(search_kwargs={"k": 5})

# 4. LLM
llm = AzureChatOpenAI(
    model="gpt-35-turbo",
    api_key=...,
    endpoint=...
)

# 5. Chain (RAG)
qa = RetrievalQA.from_chain_type(
    llm=llm,
    retriever=retriever,
    chain_type="stuff"  # pass all chunks into prompt
)

# 6. Query
result = qa.run("Is my iron normal?")
```

### LangChain vs. raw code
| Aspect | LangChain | Raw Code |
|--------|-----------|----------|
| Setup | Few lines | Many lines |
| Flexibility | High (composable) | Very high (full control) |
| Debugging | Harder (abstraction) | Easier (you see everything) |
| Speed | Slightly slower | Optimal |
| For beginners | Better (scaffolding) | Steeper |

### For Medi-Vault
You have two choices:
1. **Use LangChain**: faster setup, less code, good for internship
2. **Raw Node.js code**: more control, easier debugging

I recommend LangChain for speed, but understand that LangChain is optional. Many production RAG systems use raw code.

### Interview question
*"What does LangChain do that you couldn't do with raw API calls?"*

**Good answer:** "LangChain provides abstractions and composition. For example, `RetrievalQA` combines retrieval + prompt formatting + LLM calling in one call. Without it, you'd manually: (1) embed query, (2) search Chroma, (3) format prompt, (4) call LLM, (5) parse response. LangChain handles the plumbing. Tradeoff: you lose fine-grained control and debug visibility."

---

## 9. RAG (Retrieval-Augmented Generation)

### What problem does it solve?
LLMs can hallucinate. RAG grounds LLM answers in retrieved documents, so it only answers based on your data.

### Why RAG exists
**Problem: LLM Hallucination**
```
Without RAG:
  User: "What was my cholesterol in January?"
  LLM: "Your cholesterol was 200 mg/dL." (made up!)

With RAG:
  User: "What was my cholesterol in January?"
  System: Retrieve documents → find Lab_Report_Jan.pdf
  LLM: "Your cholesterol was 200 mg/dL. [Source: Lab_Report_Jan.pdf]"
```

### How RAG works
1. User asks a question
2. Retrieve relevant chunks from documents
3. Build a prompt: "Answer based ONLY on these chunks: {chunks}"
4. Call LLM with the prompt
5. LLM answers using only retrieved context

### RAG vs. Fine-tuning
| Approach | Cost | Setup | Customization | Data Privacy |
|----------|------|-------|---------------|--------------|
| **RAG** | Low | Fast | Easy (just add docs) | Your data stays local (encrypted) |
| **Fine-tuning** | High | Slow | Deep (model weights) | Data goes to provider |

For medical records, RAG is safer: your data isn't used to train the model.

### RAG variants
1. **Basic RAG** (Medi-Vault uses this)
   - Retrieve → build prompt → generate answer

2. **Iterative RAG**
   - Generate → retrieve → regenerate → ...
   - More accurate but slower

3. **Hypothetical Document Embedding (HyDE)**
   - Generate hypothetical answer → use to retrieve → answer
   - Helps with abstract queries

4. **Multi-turn RAG with memory**
   - Keep conversation history
   - Refine queries based on previous answers

### Key insight: The Prompt
The prompt is where RAG happens:

```
System prompt:
"You are a medical assistant. Answer questions ONLY based on 
the provided documents. If no relevant document is found, 
reply: 'I don't see that in your records.'"

Documents (retrieved chunks):
SOURCE 1: Lab_Report_Jan.pdf, page 2, confidence: 0.95
Hemoglobin: 14.5 g/dL (normal)
Iron: 50 ug/dL (LOW)

SOURCE 2: Prescription.pdf, page 1, confidence: 0.98
Prescribed: Iron Supplement 325mg daily

User query:
"Why was I prescribed iron?"

LLM output:
"You were prescribed iron because your iron level is low 
at 50 ug/dL. [Source: Lab_Report_Jan.pdf, page 2; 
Prescription.pdf, page 1]"
```

Notice how the answer is grounded in sources. That is RAG.

### How Medi-Vault implements RAG
1. **Indexing**: chunk documents, embed, store in Chroma
2. **Retrieval**: embed query, get top-5 chunks
3. **Prompting**: build a system prompt + retrieved chunks
4. **Answering**: call Azure LLM
5. **Citations**: extract source info from retrieved chunks

### Interview question
*"Why is RAG better than just fine-tuning a model on medical data?"*

**Good answer:** "RAG is faster and safer. Fine-tuning requires (1) preparing training data, (2) retraining the model (expensive), (3) waiting days. RAG takes minutes: add documents to the vector DB and you're done. Also, fine-tuning embeds data into model weights, which can leak sensitive info. RAG keeps your data separate from the model."

---

## 10. Prompt Engineering

### What problem does it solve?
The quality of LLM output depends heavily on how you ask the question (the prompt). Good prompts get better answers.

### Why it matters
Two prompts, same LLM, different outputs:

```
Bad prompt:
"Answer: What's my iron?"

Good prompt:
"You are a medical assistant. Based ONLY on the documents below, 
answer the user's question concisely. If the answer is not in 
the documents, say 'I don't see that in your records.' Include 
the source filename and page number.

Documents:
{document_chunks}

Question: What is my iron level?"
```

The second prompt gets a better, more structured answer.

### Prompt engineering principles
1. **Role/Context**: "You are a medical assistant"
2. **Instructions**: clear, specific steps
3. **Constraints**: "answer ONLY from documents"
4. **Format**: "provide source citations"
5. **Examples** (optional): show desired output format
6. **Tone**: professional, concise, trustworthy

### Prompt template for Medi-Vault
```
System:
"You are a knowledgeable medical assistant that reads and 
summarizes patient medical records. Your role is to:
1. Answer patient questions based ONLY on their medical records.
2. Provide specific values and measurements from the records.
3. Include citations to source documents.
4. Refuse to diagnose, prescribe, or provide medical advice.
5. If asked about something NOT in the records, reply: 'I don't 
   see that information in your medical records.'

Medical Records:
{retrieved_chunks_with_sources}

Patient Question: {user_query}

Answer:"
```

### Common prompt failures
1. **Too vague**: "What do you know?" → rambling response
2. **Hallucination invitation**: "What other meds might help?" → made-up suggestions
3. **No format guidance**: answer is unstructured
4. **No constraint**: model ignores "answer ONLY from documents"

### Prompt testing
Test your prompt with various queries:
- Factual: "What is my iron?" → should cite source
- Comparative: "How did my cholesterol change?" → should look across documents
- Out-of-scope: "Do I have cancer?" → should refuse/decline

### How Medi-Vault uses prompt engineering
1. Define system prompt with role, constraints, format
2. Append retrieved chunks (sources)
3. Append user question
4. Call LLM
5. Parse response for citations
6. Return to user

### Interview question
*"How do you prevent the LLM from hallucinating about medicine that was never prescribed?"*

**Good answer:** "Use explicit constraints in the system prompt: 'Answer ONLY based on the provided documents' and 'If not in records, say so.' Retrieve only relevant documents (good retrieval quality). Test with out-of-scope questions (e.g., 'Can you prescribe something?') and ensure the model refuses. Monitor model outputs and log queries where it broke the constraint, then adjust the prompt."

---

## 11. Citations & Traceability

### What problem does it solve?
Users need to know where answers come from. Citations build trust and enable verification.

### Why it's important
Medical advice without sources is unreliable:
```
Bad: "Your iron is low."
Good: "Your iron is low at 50 ug/dL. [Source: Lab_Report_Jan_2024.pdf, page 2, confidence: 0.95]"
```

The second answer is verifiable and trustworthy.

### Citation metadata
For each retrieved chunk, store and pass to LLM:
- Filename
- Page number (if multi-page)
- OCR confidence
- Chunk ID
- Date uploaded (optional)

### How to enforce citations
1. **In retrieval**: return full metadata with chunks
2. **In prompt**: enumerate sources
   ```
   SOURCE 1 — Lab_Report.pdf | page 2 | confidence 0.95
   {chunk_text}
   
   SOURCE 2 — Prescription.pdf | page 1 | confidence 0.98
   {chunk_text}
   ```
3. **In LLM instruction**: "End each fact with [Source: X]"
4. **Post-processing**: if LLM forgets citations, add them

### Citation formats
**Simple**: [Source: Lab_Report.pdf]
**Detailed**: [Source: Lab_Report.pdf | page 2 | confidence: 0.95 | chunk_id: abc123]

For Medi-Vault, use:
```
[Source: {filename} | page {page} | confidence: {confidence}]
```

### Handling citations in the UI
Frontend shows:
```
Answer: Your iron is low at 50 ug/dL.
[Source: Lab_Report_Jan.pdf | page 2 | confidence: 95%]

[Click "View Source" to see the exact chunk]
```

Optional: on click, highlight the chunk in the document.

### Interview question
*"What happens if the LLM cites a source that doesn't match the retrieved chunk?"*

**Good answer:** "That is a citation hallucination. The answer may be correct, but the source label is wrong or invented, which breaks trust and traceability. Prevent it by passing source metadata into the prompt, forcing an exact citation format, verifying the returned citation against retrieved chunk IDs or filenames, and replacing invalid citations with the backend's retrieved source metadata. If the citation cannot be verified, remove the unsupported claim or refuse to answer."

---

# LEVEL 4: IMPLEMENTATION DETAILS

## 12. Azure Vision API

### What it does
OCR: converts images/PDFs to text with confidence scores.

### Key operations for Medi-Vault
```
Input: image file (JPG, PNG) or PDF
Output: JSON with lines, words, confidence scores

API endpoint: 
  POST {AZURE_ENDPOINT}/vision/v3.2/read/analyzeImage

Response structure:
{
  "analyzeResult": {
    "readResults": [
      {
        "page": 1,
        "lines": [
          {
            "text": "Hemoglobin 14.5 g/dL",
            "confidence": 0.95,
            "words": [...]
          }
        ]
      }
    ]
  }
}
```

### Handling async calls
Azure Vision is async: you submit a job and poll for results.

```
Step 1: POST request with image
Response: operationLocation header with job URL

Step 2: Poll the job URL until status = "succeeded"
Step 3: GET result JSON

In code:
- Use async/await (Node.js)
- Show loading spinner in UI
- Timeout if job takes >60 seconds
```

### Costs
- First 5000 images/month: free
- After: ~$2 per 1000 images

### How Medi-Vault uses it
1. User uploads JPG/PNG/PDF
2. Backend calls Azure Vision Read API
3. Poll for results (show spinner in UI)
4. Extract text from JSON
5. Clean and chunk
6. Embed and store

### Interview question
*"Why is Azure Vision async instead of synchronous?"*

**Good answer:** "OCR processing can take several seconds, especially for large PDFs, handwritten notes, and scanned reports. Instead of keeping the client waiting and risking timeouts, Azure accepts the job, processes it in the background, and returns a job ID. The application then polls for the result. This improves scalability and is a common pattern used in cloud services for long-running tasks."

---

## 13. Azure Embeddings API

### What it does
Converts text to embeddings (vectors).

### API call
```
Method: POST
Endpoint: {AZURE_ENDPOINT}/openai/deployments/{MODEL}/embeddings?api-version=2023-10-01

Request body:
{
  "input": [
    "Hemoglobin 14.5 g/dL",
    "Iron 50 ug/dL",
    ...
  ]
}

Response:
{
  "data": [
    {
      "embedding": [0.12, -0.45, ..., 0.99],
      "index": 0
    },
    {
      "embedding": [0.22, 0.13, ..., -0.15],
      "index": 1
    }
  ]
}
```

### Batching
Send multiple texts in one request (more efficient):
```
"input": [text1, text2, text3, ..., text32]  # batch of 32
```

Returns 32 embeddings.

### Costs
- ~$0.02 per 1M tokens (very cheap)

### How Medi-Vault uses embeddings
1. **Indexing**: batch chunks, call API, store vectors in Chroma
2. **Querying**: embed user query, search Chroma

### Interview question
*"Why batch embeddings instead of one-by-one?"*

**Already answered:** Batching reduces API calls, saves cost, improves latency.

---

## 14. Azure Generative Models (GPT)

### What it does
Chat/completion API for answering questions.

### API call
```
Method: POST
Endpoint: {AZURE_ENDPOINT}/openai/deployments/{MODEL}/chat/completions?api-version=2024-02-15-preview

Request body:
{
  "messages": [
    {
      "role": "system",
      "content": "You are a medical assistant..."
    },
    {
      "role": "user",
      "content": "Is my iron normal? Here are my records: ..."
    }
  ],
  "temperature": 0.7,
  "max_tokens": 500
}

Response:
{
  "choices": [
    {
      "message": {
        "role": "assistant",
        "content": "Your iron is low at 50 ug/dL..."
      }
    }
  ]
}
```

### Model choices
- **gpt-4o**: most capable, more expensive
- **gpt-35-turbo**: faster, cheaper, good enough for medical summaries

For Medi-Vault, gpt-35-turbo is recommended (faster, cheaper).

### Temperature
- Low (0.0–0.3): deterministic, factual (good for medical)
- High (0.7–1.0): creative, variable (not ideal for medicine)

Use temperature=0.2–0.3 for medical records.

### Streaming (optional)
Instead of waiting for full response, stream tokens as they arrive:
```
"stream": true
```

Gives the user a responsive UI.

### Costs
- gpt-35-turbo: ~$0.50–1.00 per 1M tokens (input), ~$1.50–2.00 per 1M tokens (output)
- gpt-4o: ~2–3x more expensive

### How Medi-Vault uses it
1. Construct prompt with system instructions + retrieved chunks + user query
2. Call Chat Completions API
3. Parse response
4. Return to user

### Interview question
*"Why use temperature 0.2 instead of 0.7 for medical records?"*

**Good answer:** "Lower temperature makes the model more deterministic and factual. For medical records, you want the model to stick to facts, not improvise or be creative. High temperature increases hallucination risk. Temperature 0.2 is a good conservative choice; you can tune it based on test results."

---

## 15. Error Handling & Reliability

### Common failure modes
1. **API timeout**: Azure takes too long
   - Mitigation: set timeout, show spinner, retry with backoff

2. **Malformed OCR**: garbled text from blurry image
   - Mitigation: filter by confidence, post-process, flag for manual review

3. **Embedding API quota exceeded**: hitting rate limits
   - Mitigation: batch smartly, implement queuing, throttle

4. **Chroma persistence failure**: corrupted DB
   - Mitigation: backup regularly, test startup, handle gracefully

5. **Missing API keys**: `.env` not loaded
   - Mitigation: validate at startup, provide clear error message

### Error handling strategies
```javascript
// Pseudo-code
async function uploadDocument(file) {
  try {
    // 1. Validate file
    if (!file.size || file.size > 50MB) {
      throw new Error("File too large");
    }

    // 2. OCR with retry
    let ocr_result;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        ocr_result = await callAzureVision(file);
        break;
      } catch (e) {
        if (attempt === 2) throw e;
        await sleep(2000 * (attempt + 1));  // exponential backoff
      }
    }

    // 3. Clean text
    const cleaned = cleanOCRText(ocr_result);
    if (!cleaned.length) {
      throw new Error("No text extracted");
    }

    // 4. Chunk and embed
    const chunks = splitText(cleaned);
    const embeddings = await batchEmbed(chunks);  // batch for efficiency

    // 5. Store in Chroma
    await chroma.upsert(chunks, embeddings);

    return { success: true, count: chunks.length };

  } catch (error) {
    // Log, report to user
    console.error("Upload failed:", error);
    res.status(400).json({ error: error.message });
  }
}
```

### Best practices
1. **Validate at every step**: file size, API responses, Chroma writes
2. **Implement retries with backoff**: exponential backoff for transient failures
3. **Log everything**: timestamps, API calls, errors
4. **Graceful degradation**: if optional feature fails, don't crash the whole app
5. **User feedback**: show progress, errors, completion status
6. **Timeouts**: set explicit timeouts on all API calls
---

# Summary: Concept Dependencies

You now have all Level 1–4 concepts. Here is the dependency tree for implementation:

```
OCR (13) & Azure Vision API (12)
  ↓ (extract text)
Chunking (6)
  ↓ (split text)
Embeddings (4) & Azure Embeddings API (13)
  ↓ (create vectors)
Vector Database (5) - ChromaDB
  ↓ (store vectors)
Retrieval (7)
  ↓ (find top-k)
Prompt Engineering (10) & RAG (9)
  ↓ (format prompt)
Azure Generative Models (14) - GPT
  ↓ (generate answer)
Citations (11)
  ↓ (format output)
Error Handling (15)
  ↓ (reliability)
LangChain (8) - Optional wrapper
```

---

# Interview Preparation: Key Questions

By the end of Phase 2, you should be able to answer:

1. **What is RAG and why does Medi-Vault use it?**
2. **How do embeddings enable semantic search?**
3. **Why chunk documents instead of embedding the whole file?**
4. **What is the difference between retrieval, ranking, and reranking?**
5. **Why use ChromaDB instead of a traditional SQL database?**
6. **How do you prevent LLM hallucinations?**
7. **What is a confidence score and how does it relate to OCR quality?**
8. **Why batch embedding requests?**
9. **How would you debug a case where relevant chunks are not being retrieved?**
10. **What are the tradeoffs between fine-tuning and RAG?**

---

# Next Phase

Once you have absorbed these concepts, move to **PHASE 3 — System Design**.

In Phase 3, you will:
1. Draw architecture diagrams (component, data flow, sequence)
2. Map each concept to a system component
3. Plan the API endpoints and data models
4. Identify scalability concerns and failure cases

---

**End of PHASE 2**
