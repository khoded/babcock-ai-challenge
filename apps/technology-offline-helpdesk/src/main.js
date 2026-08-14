import './style.css';
import { pipeline } from '@huggingface/transformers';
import { configureTransformers, preferredDevice } from '../../../shared/transformers-config.js';
import { MODELS } from '../../../shared/models.config.js';

const mode = configureTransformers();
const MODEL = MODELS.technology.id;
let embedder;

const docs = [
  ['Wi-Fi access','Connect to the guest Wi-Fi and accept the browser sign-in page.'],
  ['Printer issue','Check that you are connected to the office network and select the nearest printer.'],
  ['Forgotten password','Use the account recovery portal or contact the service desk if recovery fails.'],
  ['Meeting room','Reserve rooms using the company calendar and check the room display before entering.'],
  ['Laptop performance','Restart unused applications, check storage space, and contact support if the issue continues.']
];
let vectors = [];
const cosine=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)/(Math.sqrt(a.reduce((s,x)=>s+x*x,0))*Math.sqrt(b.reduce((s,x)=>s+x*x,0)));

async function vec(text){
  const out = await embedder(text,{pooling:'mean',normalize:true});
  return Array.from(out.data);
}

document.querySelector('#app').innerHTML = `
<div class="shell"><div class="eyebrow">Group 3 · Technology</div><h1>Offline Help Desk</h1>
<p class="muted">Ask a natural-language question and search local FAQ content semantically. Model source: ${mode}; inference stays local.</p>
<div class="card challenge"><strong>Your challenge:</strong> Turn semantic search into a better digital service: campus support, company IT, library discovery, onboarding, or another use case.</div>
<div class="card"><input id="q" type="text" value="How can I get back into my account?"/><div id="status" class="status">Model not loaded.</div><button id="search">Search locally</button><div id="results"></div></div>
<div class="footer">Extension ideas: replace the FAQs, add categories, build a better answer card, add confidence, test vague questions, or design escalation to a human.</div></div>`;
const status=document.querySelector('#status');
document.querySelector('#search').onclick=async(e)=>{
  e.target.disabled=true;
  try{
    if(!embedder){status.textContent='Loading embedding model…';embedder=await pipeline(MODELS.technology.task,MODEL,{device:preferredDevice(),dtype:'fp32'});vectors=[];for(const d of docs)vectors.push(await vec(d.join(' ')));}
    status.textContent='Searching locally…';const qv=await vec(document.querySelector('#q').value);const ranked=docs.map((d,i)=>({d,score:cosine(qv,vectors[i])})).sort((a,b)=>b.score-a.score).slice(0,3);
    document.querySelector('#results').innerHTML=ranked.map(x=>`<div class="result"><strong>${x.d[0]}</strong> <span class="score">${(x.score*100).toFixed(1)}%</span><br>${x.d[1]}</div>`).join('');status.textContent='Done — no remote search service used.';
  }catch(err){status.textContent=`Error: ${err.message}`;}e.target.disabled=false;
};
