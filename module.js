
// Minimal SCORM 1.2 adapter shim so the package "works" if an LMS calls the API.
// This won't fully implement SCORM, but keeps the demo self-contained.
window.API = {
  LMSInitialize: function(){ console.log('LMSInitialize'); return "true";},
  LMSFinish: function(){ console.log('LMSFinish'); return "true";},
  LMSGetValue: function(){ return "";},
  LMSSetValue: function(){ return "true";},
  LMSCommit: function(){ return "true";},
  LMSGetLastError: function(){ return "0";},
  LMSGetErrorString: function(){ return "";},
  LMSGetDiagnostic: function(){ return "";}
};

const state = {
  step: 0,
  mythFacts: {
    "AI writes entire essays undetectably every time.": false,
    "AI can hallucinate incorrect information.": true,
    "Asking AI to brainstorm is always plagiarism.": false,
    "Clear classroom AI norms reduce misuse.": true
  },
  mythPlaced: {},
  scenarioChoice: null,
  policyDraft: ""
};

function go(step){
  state.step = step;
  document.querySelectorAll('.screen').forEach((s,i)=>{
    s.style.display = (i===step)?'block':'none';
  });
  document.querySelectorAll('.stepper .dot').forEach((d,i)=>{
    d.classList.toggle('active', i<=step);
  });
  document.querySelectorAll('.module-nav button').forEach((b,i)=>{
    b.classList.toggle('active', i===step);
  });
}

function initMyths(){
  const mythArea = document.getElementById('myths');
  mythArea.innerHTML = "";
  Object.keys(state.mythFacts).forEach((text,i)=>{
    const el = document.createElement('div');
    el.className='tag';
    el.draggable=true;
    el.textContent=text;
    el.dataset.key = text;
    el.addEventListener('dragstart', e=>{
      e.dataTransfer.setData('text/plain', text);
    });
    mythArea.appendChild(el);
  });
  document.querySelectorAll('.dropzone').forEach(dz=>{
    dz.addEventListener('dragover', e=>e.preventDefault());
    dz.addEventListener('drop', e=>{
      e.preventDefault();
      const key = e.dataTransfer.getData('text/plain');
      const isFactZone = dz.id==='factZone';
      const correct = state.mythFacts[key]===isFactZone;
      const pill = document.createElement('div');
      pill.className = 'tag';
      pill.textContent = key;
      dz.appendChild(pill);
      dz.classList.remove('incorrect','correct');
      dz.classList.add(correct?'correct':'incorrect');
      state.mythPlaced[key]=isFactZone;
      showToast('mythToast', correct ? 'Nice! That belongs here.' : 'Not quite—think again. Consider how AI actually behaves.');
    });
  });
}

function showToast(id,msg){
  const t=document.getElementById(id);
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2000);
}

function chooseScenario(choice){
  state.scenarioChoice = choice;
  const fb = document.getElementById('scenarioFeedback');
  if(choice==='coach'){
    fb.innerHTML = '<span style="color:var(--ok);font-weight:700">Strong move:</span> Coaching with transparent expectations builds integrity and skills. Document your policy and follow up.';
  }else if(choice==='zero'){
    fb.innerHTML = '<span style="color:var(--warn);font-weight:700">Partial:</span> Academic integrity matters, but a zero without investigation or guidance can miss a teachable moment.';
  }else{
    fb.innerHTML = '<span style="color:var(--warn);font-weight:700">Partial:</span> A do-over is empathetic—pair it with explicit AI norms and skill-building supports.';
  }
}

function savePolicy(){
  const v = document.getElementById('policy').value.trim();
  state.policyDraft = v;
  showToast('policyToast', v ? 'Saved! Export at the end.' : 'Write a short policy before saving.');
}

function exportPolicy(){
  const blob = new Blob([state.policyDraft||''], {type:'text/plain'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Hana_Morsi_AI_Classroom_Policy_Draft.txt';
  a.click();
}

window.addEventListener('DOMContentLoaded', ()=>{
  go(0);
  initMyths();
});
