const axios = require('axios');
require('dotenv').config();

const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
const apiKey = process.env.AZURE_OPENAI_KEY;

if (!endpoint || !apiKey) {
  console.error('Missing AZURE_OPENAI_ENDPOINT or AZURE_OPENAI_KEY in .env');
  process.exit(1);
}

const apiVersionsToTry = [
  '2025-01-01-preview',
  '2024-12-01-preview',
  '2023-10-01'
];

async function tryList(version){
  const normalized = endpoint.replace(/\/$/, '');
  const url = `${normalized}/openai/deployments?api-version=${version}`;
  try{
    const r = await axios.get(url, { headers: { 'api-key': apiKey }, timeout: 15000 });
    return { ok: true, status: r.status, data: r.data, url };
  }catch(err){
    return { ok: false, status: err.response?.status, data: err.response?.data, message: err.message, url };
  }
}

async function listDeployments(){
  for(const v of apiVersionsToTry){
    console.log('\nTrying API version:', v);
    const res = await tryList(v);
    console.log('Requested URL:', res.url);
    if(res.ok){
      console.log('Success with version', v, 'status', res.status);
      console.log(JSON.stringify(res.data, null, 2));
      return;
    } else {
      console.error('Failed for version', v, '- status:', res.status);
      if(res.data) console.error(JSON.stringify(res.data, null, 2));
      else console.error('Message:', res.message);
    }
  }
  console.error('\nAll API-version attempts failed. Confirm the Azure OpenAI resource endpoint and that the resource supports the OpenAI deployments API.');
  process.exit(1);
}

listDeployments();
