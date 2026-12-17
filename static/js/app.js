(function(){
const chapters=JSON.parse(document.getElementById('chapterList').dataset.chapters||'[]');
const bank=window.JAYAM_QUESTION_BANK||[];
const $=id=>document.getElementById(id);
let paperQuestions=[],showKey=false;
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function selected(){return [...document.querySelectorAll('.chapter-check:checked')].map(x=>x.value);}
function markCounts(){const nums=[1,2,3,5].map(n=>Math.max(0,Number($('n'+n).value)||0));$('markSummary').textContent='Total: '+nums.reduce((s,n,i)=>s+n*[1,2,3,5][i],0)+' marks · '+nums.reduce((a,b)=>a+b,0)+' questions';}
function init(){
const list=$('chapterList');
const data=window.JAYAM_CHAPTERS||[];
list.dataset.chapters=JSON.stringify(data);
list.innerHTML=data.map(c=>'<label><input class="chapter-check" type="checkbox" value="'+escapeHtml(c.name)+'" checked> <span>'+escapeHtml(c.name)+' <a href="/docs/'+encodeURIComponent(c.slug)+'/" target="_blank" rel="noopener">Textbook</a></span></label>').join('');
$('date').value=new Date().toISOString().slice(0,10);
[1,2,3,5].forEach(n=>$('n'+n).addEventListener('input',markCounts));
$('selectAll').onclick=()=>document.querySelectorAll('.chapter-check').forEach(x=>x.checked=true);
$('clearAll').onclick=()=>document.querySelectorAll('.chapter-check').forEach(x=>x.checked=false);
$('generate').onclick=generate;$('newSet').onclick=generate;
$('toggleKey').onclick=()=>{if(!paperQuestions.length)return alert('Generate a paper first.');showKey=!showKey;render();};
$('printPaper').onclick=()=>{if(!paperQuestions.length)return alert('Generate a paper first.');window.print();};
markCounts();
}
function generatedTemplates(chapter){
const c=(window.JAYAM_CHAPTERS||[]).find(x=>x.name===chapter);
if(!c)return [];
const summary=c.summary;
return [
{chapter,marks:2,question:'Define the central concept of '+chapter+'.',options:[],correct:'',difficulty:'Easy',answer:'Write a precise textbook definition and include the key terms relevant to '+chapter+'.',origin:'generated'},
{chapter,marks:3,question:'Explain three important points related to '+chapter+'.',options:[],correct:'',difficulty:'Moderate',answer:'Use the chapter summary as a guide: '+summary+' Organise the answer into three clear points.',origin:'generated'},
{chapter,marks:5,question:'Discuss the important principles, properties and applications covered in '+chapter+'.',options:[],correct:'',difficulty:'Difficult',answer:'Develop a structured answer using the following chapter themes: '+summary+' Include relevant equations, reactions, diagrams or examples where appropriate.',origin:'generated'}
];
}
async function generate(){
const ch=selected();if(!ch.length)return alert('Select at least one chapter.');
const source=$('source').value,diff=$('difficulty').value;
let pool=bank.filter(q=>ch.includes(q.chapter)&& (source!=='generated') && (diff==='Mixed'||q.difficulty===diff));
if(source!=='textbook'){
  try {
    const response=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chapters:ch,counts:{1:Number($('n1').value)||0,2:Number($('n2').value)||0,3:Number($('n3').value)||0,5:Number($('n5').value)||0},difficulty:diff})});
    if(response.ok){const payload=await response.json();pool.push(...(payload.questions||[]).map(q=>({...q,origin:'generated'})));}
    else {ch.forEach(c=>pool.push(...generatedTemplates(c)));alert('Live AI is not configured or is temporarily unavailable. Template-generated practice prompts are used instead. Add OPENAI_API_KEY in Vercel project settings to enable live AI generation.');}
  } catch(e) {ch.forEach(c=>pool.push(...generatedTemplates(c)));alert('Could not reach the AI endpoint. Template-generated practice prompts are used instead.');}
}
const chosen=[];
[1,2,3,5].forEach(m=>{
const needed=Math.max(0,Number($('n'+m).value)||0);
const candidates=pool.filter(q=>q.marks===m);
if(source==='both'){
  const book=shuffle(candidates.filter(q=>q.origin==='textbook'));
  const generated=shuffle(candidates.filter(q=>q.origin==='generated'));
  const bookTarget=Math.ceil(needed/2);
  const first=book.slice(0,bookTarget);
  const second=generated.slice(0,Math.max(0,needed-first.length));
  const remaining=shuffle([...book.slice(first.length),...generated.slice(second.length)]);
  chosen.push(...first,...second,...remaining.slice(0,Math.max(0,needed-first.length-second.length)));
}else chosen.push(...shuffle(candidates).slice(0,needed));
});
if(!chosen.length)return alert('No matching questions found. Select more chapters or change the question source/difficulty.');
const requested=[1,2,3,5].reduce((s,m)=>s+(Number($('n'+m).value)||0),0);
if(chosen.length<requested)alert('Only '+chosen.length+' matching questions are available for the selected chapters and filters. The paper will contain the available questions.');
const arrangement=$('arrangement').value;
if(arrangement==='random')paperQuestions=shuffle(chosen);
else if(arrangement==='chapter')paperQuestions=chosen.sort((a,b)=>a.chapter.localeCompare(b.chapter)||a.marks-b.marks);
else paperQuestions=chosen.sort((a,b)=>a.marks-b.marks);
showKey=false;render();
}
function render(){
const total=paperQuestions.reduce((s,q)=>s+q.marks,0);
const labels={1:'SECTION A – Choose the correct answer',2:'SECTION B – Answer in brief',3:'SECTION C – Answer briefly',5:'SECTION D – Answer in detail'};
let html='<div class="paper-head"><h2>JAYAM MATRIC HIGHER SECONDARY SCHOOL</h2><h3>SANKARAPURAM – KALLAKURICHI DISTRICT</h3><div><b>'+escapeHtml($('exam').value.toUpperCase())+' – XII STANDARD</b></div><div><b>CHEMISTRY</b></div><div class="meta"><span>Date: '+escapeHtml($('date').value||'____________')+'</span><span>Time: '+escapeHtml($('duration').value)+'</span><span>Maximum Marks: '+total+'</span></div></div><div class="instructions"><b>Instructions:</b> Answer all questions. Choose the most appropriate answer in Section A. Show essential steps for numerical problems.</div>';
let groups;
if($('arrangement').value==='chapter')groups=[['Selected Questions',paperQuestions]];
else groups=[1,2,3,5].map(m=>[labels[m],paperQuestions.filter(q=>q.marks===m)]).filter(g=>g[1].length);
let no=0;
groups.forEach(([title,items])=>{
html+='<section class="section"><h3>'+escapeHtml(title)+'</h3>';
items.forEach(q=>{
no++;html+='<div class="question"><div class="qline"><span class="qnum">'+no+'.</span><span>'+escapeHtml(q.question)+'</span><span class="marks">['+q.marks+' mark'+(q.marks>1?'s':'')+']</span></div>';
if(q.marks===1&&q.options?.length===4)html+='<div class="options">'+q.options.map((o,i)=>'<span>('+String.fromCharCode(65+i)+') '+escapeHtml(o)+'</span>').join('')+'</div>';
if(showKey)html+='<div class="answer"><b>Answer / marking guidance:</b> '+escapeHtml(q.answer)+' '+(q.correct?'<b>Correct option: '+escapeHtml(q.correct)+'</b>':'')+'</div>';
html+='<div class="chapter-tag">'+escapeHtml(q.chapter)+' · '+(q.origin==='generated'?'AI-generated practice question':'Textbook-aligned bank')+'</div></div>';
});
html+='</section>';
});
html+='<div class="source-note">Textbook source: tnebooks/12th-chemistry (English content). AI-generated questions require the configured server-side AI service; otherwise clearly labelled template-assisted prompts are used. This is a practice-paper tool, not an official board paper. Teacher verification is essential.</div>';
$('paper').innerHTML=html;$('paper').classList.toggle('show-key',showKey);$('toggleKey').textContent=showKey?'Hide answer key':'Show answer key';
}
init();
})();