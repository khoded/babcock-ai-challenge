import './style.css';
import { env, pipeline } from '@huggingface/transformers';

const mode=import.meta.env.VITE_MODEL_MODE||'remote';
env.allowLocalModels=true;env.localModelPath='/models/';env.allowRemoteModels=mode!=='local';
const MODEL='onnx-community/whisper-tiny.en';
let transcriber;

document.querySelector('#app').innerHTML=`<div class="shell"><div class="eyebrow">Group 1 · Health & Wellbeing</div><h1>Private Voice Journal</h1><p class="muted">Record a short voice note and transcribe it locally. This is a wellbeing/product-design exercise — not a diagnostic tool. Model source: ${mode}.</p><div class="card challenge"><strong>Your challenge:</strong> Turn private speech-to-text into a helpful wellbeing or accessibility experience without diagnosing or giving unsafe medical advice.</div><div class="card"><div id="status" class="status">Ready to record.</div><button id="record">Start 8-second recording</button><h3>Transcript</h3><div id="text" class="result muted">Nothing yet.</div></div><div class="footer">Extension ideas: mood journaling without diagnosis, accessibility notes, reflection prompts, privacy controls, summaries, or a handoff to trusted professional support.</div></div>`;
const status=document.querySelector('#status'),btn=document.querySelector('#record');
btn.onclick=async()=>{
  btn.disabled=true;
  try{
    status.textContent='Requesting microphone…';const stream=await navigator.mediaDevices.getUserMedia({audio:true});const rec=new MediaRecorder(stream);const chunks=[];rec.ondataavailable=e=>chunks.push(e.data);rec.start();status.textContent='Recording for 8 seconds…';await new Promise(r=>setTimeout(r,8000));rec.stop();await new Promise(r=>rec.onstop=r);stream.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:rec.mimeType});const url=URL.createObjectURL(blob);
    if(!transcriber){status.textContent='Loading speech model…';transcriber=await pipeline('automatic-speech-recognition',MODEL,{device:navigator.gpu?'webgpu':'wasm'});}
    status.textContent='Transcribing locally…';const out=await transcriber(url);document.querySelector('#text').textContent=out.text||'No speech recognized.';status.textContent='Done — audio inference ran on this laptop.';
  }catch(err){status.textContent=`Error: ${err.message}`;}btn.disabled=false;
};
