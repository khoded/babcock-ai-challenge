import './style.css';
import { env, pipeline } from '@huggingface/transformers';

const mode = import.meta.env.VITE_MODEL_MODE || 'remote';
env.allowLocalModels = true;
env.localModelPath = '/models/';
env.allowRemoteModels = mode !== 'local';

const MODEL = 'MoritzLaurer/deberta-v3-xsmall-zeroshot-v1.1-all-33';
let classifier;

document.querySelector('#app').innerHTML = `
<div class="shell">
  <div class="eyebrow">Group 2 · Finance</div>
  <h1>Smart Expense Sorter</h1>
  <p class="muted">Classify transaction descriptions into useful categories. Model source: ${mode}; inference stays on this laptop.</p>
  <div class="card challenge"><strong>Your challenge:</strong> Turn this classifier into a useful finance product — budgeting, fraud triage, expense reporting, financial education or something better.</div>
  <div class="card">
    <label>Transaction descriptions</label>
    <textarea id="text">Uber trip to campus\nMonthly Netflix payment\nLunch at cafeteria\nElectricity bill payment</textarea>
    <p><label>Categories (comma separated)</label></p>
    <input id="labels" type="text" value="transport, entertainment, food, utilities, education, shopping" />
    <div id="status" class="status">Model not loaded.</div>
    <button id="run">Classify locally</button>
    <div id="results"></div>
  </div>
  <div class="footer">Extension ideas: add totals, flag unusual spending, redesign the UX, change categories, explain classifications, or test where the model fails.</div>
</div>`;

const status = document.querySelector('#status');
const run = document.querySelector('#run');
run.onclick = async () => {
  run.disabled = true;
  try {
    if (!classifier) {
      status.textContent = 'Loading model… first run may download model files.';
      classifier = await pipeline('zero-shot-classification', MODEL, { device: navigator.gpu ? 'webgpu' : 'wasm' });
    }
    const lines = document.querySelector('#text').value.split('\n').map(x=>x.trim()).filter(Boolean);
    const labels = document.querySelector('#labels').value.split(',').map(x=>x.trim()).filter(Boolean);
    status.textContent = 'Running local inference…';
    const out = [];
    for (const line of lines) {
      const r = await classifier(line, labels, { hypothesis_template: 'This transaction is about {}.', multi_label: false });
      out.push({line,label:r.labels[0],score:r.scores[0]});
    }
    document.querySelector('#results').innerHTML = out.map(x=>`<div class="result"><strong>${x.line}</strong><br>${x.label} <span class="score">${(x.score*100).toFixed(1)}%</span></div>`).join('');
    status.textContent = 'Done — inference ran on this laptop.';
  } catch (e) { status.textContent = `Error: ${e.message}`; }
  run.disabled = false;
};
