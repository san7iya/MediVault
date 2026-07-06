const axios = require("axios");
require("dotenv").config();

const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
const apiKey = process.env.AZURE_OPENAI_KEY;
const embeddingDeployment = process.env.AZURE_OPENAI_EMBEDDINGS_DEPLOYMENT;

console.log("Starting Azure connectivity test...");
console.log("Endpoint found:", !!endpoint);
console.log("API key found:", !!apiKey);
console.log("Deployment found:", !!embeddingDeployment);

// validate required env vars
const missing = [];
if (!endpoint) missing.push("AZURE_OPENAI_ENDPOINT");
if (!apiKey) missing.push("AZURE_OPENAI_KEY");
if (!embeddingDeployment) missing.push("AZURE_OPENAI_EMBEDDINGS_DEPLOYMENT");

if (missing.length > 0) {
  console.error("Missing required environment variables:", missing.join(", "));
  process.exit(1);
}

console.log("Config OK - proceeding");

async function testConnection() {
    const normalizedEndpoint = endpoint.replace(/\/$/, "");
    const embeddingsUrl = `${normalizedEndpoint}/openai/deployments/${embeddingDeployment}/embeddings?api-version=2023-10-01`;
    console.log("Embeddings URL:");
    console.log(embeddingsUrl);
    console.log("Embedding Deployment:", embeddingDeployment);
    const headers = {
        "api-key": apiKey,
        "Content-Type": "application/json"
    }

    const body = {
        input: "Medi-Vault connectivity test"
    }

    try {
        const response = await axios.post(embeddingsUrl, body, { headers, timeout: 10000 });
        console.log(response.status);
        const embedding = response.data?.data?.[0]?.embedding;
        if(embedding) {
            console.log('OK — status', response.status, 'embedding length:', embedding.length);
        } else {
            console.error('Unexpected response format', response.data);
            process.exit(1);
        }
        console.log("Request completed");
    } catch(error) {
        console.error("Status:", error.response?.status);
        console.error("Data:", error.response?.data);
        console.error("Message:", error.message);
    }
}

testConnection();