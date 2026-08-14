import './style.css';
import { pipeline } from '@huggingface/transformers';
import { configureTransformers, preferredDevice } from '../../../shared/transformers-config.js';
import { MODELS } from '../../../shared/models.config.js';

const mode = configureTransformers();
const MODEL=MODELS.sustainability.id;
let detector;

const recyclingHints={bottle:'Check the material label; many plastic/glass bottles belong in dedicated recycling.',cup:'Check whether the cup is reusable, paper-coated, plastic or compostable.',book:'Donate or recycle with paper if it cannot be reused.','cell phone':'Do not place electronics in household recycling; use an e-waste collection point.',laptop:'Use an electronics/e-waste collection point.',can:'Rinse if required locally and place in metal/packaging recycling.'};

document.querySelector('#app').innerHTML=`<div class="shell"><div class="eyebrow">Group 4 · Sustainability</div><h1>Recycling Assistant</h1><p class="muted">Upload a photo, detect objects locally, then turn detections into sustainability guidance. Model source: ${mode}.</p><div class="card challenge"><strong>Your challenge:</strong> Make this useful for real people — recycling, waste reduction, reuse, campus sustainability or another environmental problem.</div><div class="card"><div class="drop"><input id="file" type="file" accept="image/*"/></div><div id="status" class="status">Choose an image.</div><img id="preview" class="preview"/><div id="results"></div></div><div class="footer">Extension ideas: improve disposal guidance, count items, add impact scores, test confusing objects, redesign for accessibility, or define a campus deployment.</div></div>`;
const file=document.querySelector('#file'),preview=document.querySelector('#preview'),status=document.querySelector('#status');
file.onchange=async()=>{
  const f=file.files[0];if(!f)return;const url=URL.createObjectURL(f);preview.src=url;status.textContent='Loading detector…';
  try{if(!detector)detector=await pipeline(MODELS.sustainability.task,MODEL,{device:preferredDevice()});status.textContent='Detecting locally…';const out=await detector(url,{threshold:0.5,percentage:true});document.querySelector('#results').innerHTML=out.map(x=>`<div class="result"><strong>${x.label}</strong> ${(x.score*100).toFixed(1)}%<br>${recyclingHints[x.label]||'Team task: decide what useful sustainability action should follow this detection.'}</div>`).join('')||'<div class="result">No confident objects detected. What should the product do when AI is unsure?</div>';status.textContent='Done — inference ran on this laptop.';}catch(err){status.textContent=`Error: ${err.message}`;}
};
