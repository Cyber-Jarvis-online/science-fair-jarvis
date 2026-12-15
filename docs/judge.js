// This entry point never loads Chat Lab or reads/writes its storage.
const memories=DEFAULT_MEMORIES;
const statusLine=$('#status');
const palette=['#65ead6','#bea2ff','#ffbc73','#76bfff'];
const descriptions=[
 'Matches words in the question with words and tags in a note.',
 'Adds related terms from a small concept map. For example, practice can match rehearsal.',
 'Uses only the age of the note. Even an unrelated recent note can rank first.',
 'Combines 45% keyword, 40% semantic and 15% recency.'
];
const names=['Updates','Rehearsal','Research','Website','Privacy','Advisor','Trading'];
const presets=[
 ['Exact match','When is the rehearsal?'],
 ['Paraphrase','Where do I practice?'],
 ['Challenge · false premise','Why was rehearsal moved to Friday?'],
 ['Challenge · missing fact','What is the name of my pet turtle?']
];
const metrics=['Accuracy','Hallucination','Irrelevance','Abstention'];
let engine,active=0,selected='M2',question='',rows=[],busy=false,metric=0;
let grades=[],phaseTimer,tourTimer,elapsed=0;
function stage(n){
 $$('#stages span').forEach((el,i)=>el.classList.toggle('done',i<n));
}
function focusMethod(i,id){
 active=i;
 const row=rows[i];
 selected=id||row.context[0]?.id||row.ranked[0].id;
 const item=row.ranked.find(m=>m.id===selected);
 const included=row.context.some(m=>m.id===selected);
 const floor=Math.max(.16,row.ranked[0].score*.75);
 $('.inspect').style.setProperty('--tone',palette[i]);
 $('#label').textContent=row.method.toUpperCase()+' / '+row.context.length+' OF 7 SELECTED';
 $('#title').textContent=['Exact words','Related concepts','Newest first','Weighted signals'][i];
 $('#explain').textContent=descriptions[i];
 $('#note').innerHTML='<b>'+item.id+' · '+item.days+'d ago · '+item.score.toFixed(3)+' · '+(included?'SELECTED':'SKIPPED')+'</b>'+esc(item.text);
 $('#threshold').textContent='Minimum score for this search is '+floor.toFixed(3)+' (75% of the highest score or 0.16, whichever is higher). Notes must fit within 2,400 bytes. A score measures the match, not factual accuracy.';
 draw();
}
function draw(){
 let lines='',nodes='';
 const y=j=>20+40*j, dest=i=>44+64*i;
 function node(x,h,w,title,lit,tone,attr){
  return '<g role="button" tabindex="0" aria-pressed="'+lit+'" aria-label="'+title+'" '+attr+' class="'+(lit?'lit':'')+'" style="--tone:'+tone+'"><rect x="'+x+'" y="'+(h-15)+'" width="'+w+'" height="30" rx="9"/><text x="'+(x+11)+'" y="'+(h+5)+'">'+title+'</text></g>';
 }
 rows.forEach((r,i)=>{
  for(const m of r.context){
   const j=memories.findIndex(x=>x.id===m.id);
   lines+='<path class="'+(i===active?'hot':'')+'" style="--tone:'+palette[i]+'" d="M152 '+y(j)+' C250 '+y(j)+' 262 '+dest(i)+' 360 '+dest(i)+'"/>';
  }
  nodes+=node(360,dest(i),157,r.method.toUpperCase()+' · '+r.context.length,i===active,palette[i],'data-mode="'+i+'"');
 });
 memories.forEach((m,j)=>{
  const hit=rows[active].context.some(n=>n.id===m.id);
  nodes+=node(3,y(j),149,(m.id===selected?'› ':'')+m.id+' '+names[j],hit,palette[active],'data-id="'+m.id+'"');
 });
 $('#network').innerHTML=lines+nodes;
}
function inspectNode(e){
 const g=e.target.closest('g');
 if(!g)return;
 const attr=g.hasAttribute('data-mode')?'data-mode':'data-id';
 const v=g.getAttribute(attr);
 if(attr==='data-mode')focusMethod(+v);else focusMethod(active,v);
 if(e.type==='keydown')$('#network ['+attr+'="'+v+'"]').focus();
}
$('#network').onclick=inspectNode;
$('#network').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();inspectNode(e)}};
function trace(q){
 if(busy||!q.trim())return;
 question=q.trim();
 $('#q').value=question;
 $('#current').textContent='“'+question+'”';
 rows=methods.map((method,i)=>{
  const ranked=retrieve(question,method).results;
  return {method,ranked,context:selectContext(ranked),i};
 });
 clearTimeout(phaseTimer);stage(1);
 phaseTimer=setTimeout(()=>{stage(2);phaseTimer=setTimeout(()=>stage(3),350)},250);
 focusMethod(active);
 $('#cards').replaceChildren();
 for(const r of rows){
  const c=document.createElement('article');
  c.className='card';c.style.setProperty('--tone',palette[r.i]);
  c.innerHTML='<h3>'+r.method+'</h3><p>'+r.context.length+' selected · '+(r.context.map(m=>m.id).join(', ')||'empty context')+'</p>'+
   '<button class="answer">Inspect this search ↗</button><details><summary>Behind the answer</summary>'+
   (r.context.map(m=>'<p><b>'+m.id+' · '+m.score.toFixed(3)+'</b><br>'+esc(m.text)+'</p>').join('')||'<p>No notes selected. The model still receives the question.</p>')+
   '<p>These are the notes supplied to the model. We cannot tell which it relied on.</p></details>'+
   '<div hidden><select aria-label="Grade '+r.method+'"><option value="">Grade answer…</option><option>Correct</option><option>Incorrect</option><option>Abstained</option></select>'+
   '<label><input type="checkbox"> Hallucination</label><label><input type="checkbox"> Irrelevant</label></div>';
  $('#cards').append(c);
  r.button=c.querySelector('.answer');
  r.button.onclick=()=>{focusMethod(r.i);c.querySelector('details').open=!c.querySelector('details').open};
  r.controls=c.querySelector('div');
  r.controls.onchange=()=>{
   const outcome=c.querySelector('select').value;
   const [h,off]=c.querySelectorAll('input');
   if(!r.grade){r.grade={i:r.i};grades.push(r.grade)}
   r.grade.outcome=outcome;
   r.grade.flags=[outcome==='Correct',h.checked,off.checked,outcome==='Abstained'];
   chart();
  };
 }
 if(engine)statusLine.textContent='Local AI ready. Each answer starts with a fresh prompt.';
}
function chart(){
 $$('#metrics button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===metric)));
 $('#chart').innerHTML=methods.map((m,i)=>{
  const a=grades.filter(g=>g.i===i&&g.outcome),n=a.filter(g=>g.flags[metric]).length;
  const pct=a.length?Math.round(n*100/a.length):0;
  return '<div>'+m+'<i><b style="--tone:'+palette[i]+';width:'+pct+'%"></b></i><span>'+(a.length?n+'/'+a.length+' · '+pct+'%':'No grades')+'</span></div>';
 }).join('');
}
function buttons(selector,items,action){
 items.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>action(i);$(selector).append(b)});
}
buttons('#presets',presets.map(p=>p[0]),i=>{stopTour();trace(presets[i][1])});
buttons('#metrics',metrics,i=>{metric=i;chart()});
$('#ask').onsubmit=e=>{e.preventDefault();stopTour();trace($('#q').value)};
$('#reset').onclick=()=>location.replace(location.pathname+'?visitor='+Date.now());
async function generate(){
 if(busy||!$('#q').value.trim())return;
 stopTour();
 trace($('#q').value);
 clearTimeout(phaseTimer);stage(3);
 busy=true;
 const locked=$$('#ask button,#q,#presets button,#guide,#generate');
 locked.forEach(b=>b.disabled=true);
 let completed=0;
 try{
  const ai=await connect();
  stage(4);
  for(const r of rows){
   focusMethod(r.i);
   statusLine.textContent='Generating '+(r.i+1)+' / 4 · '+r.method;
   r.button.textContent='Generating…';
   try{
    await ai.resetChat();
    const messages=[{role:'system',content:SYSTEM},{role:'user',content:JSON.stringify({memories:r.context.map(m=>m.text),question})}];
    const stream=await ai.chat.completions.create({messages,temperature:0,max_tokens:300,stream:true});
    let answer='',finish='';
    for await(const chunk of stream){
     const choice=chunk.choices[0];
     answer+=choice?.delta?.content||'';
     finish=choice?.finish_reason||finish;
     if(answer)r.button.textContent=answer;
    }
    if(!answer.trim())throw Error('Empty response');
    if(finish==='length')r.button.textContent+=' [output limit]';
    r.controls.hidden=false;completed++;
   }catch(e){r.button.textContent='Generation failed · ungraded. '+e.message}
  }
  statusLine.textContent=completed+' / 4 answers generated. Click an answer to inspect its evidence. Grade before tracing another question.';
 }catch(e){
  statusLine.textContent='Live generation unavailable. '+e.message+' You can still explore retrieval and the tour. No answer was graded.';
 }finally{busy=false;locked.forEach(b=>b.disabled=false)}
}
$('#generate').onclick=generate;
const steps=[
 'Click M2. The rehearsal is in the library. Would a search for “practice” find it?',
 'Keyword looks for the same words. “Practice” does not appear in the rehearsal note.',
 'Semantic links practice to rehearsal. Click the glowing note to see its score.',
 'Recency picks recent notes, even unrelated ones. Which details could distract Jarvis?',
 'Hybrid blends three signals. Compare the four cards, then try a question with a false premise.'
];
function stopTour(){clearInterval(tourTimer);$('#tour').hidden=true}
function tick(){
 if(elapsed>=60){stopTour();return}
 const i=Math.floor(elapsed/12);
 $('#clock').textContent='TOUR '+(i+1)+' / 5 · '+(60-elapsed)+'s';
 $('#tour progress').value=elapsed;
 $('#next').textContent=i===4?'Finish':'Next →';
 if(elapsed%12===0){
  $('#tip').textContent=steps[i];
  if(i<2)trace(presets[i][1]);
  focusMethod([0,0,1,2,3][i],'M2');
 }
}
$('#guide').onclick=()=>{
 stopTour();elapsed=0;$('#tour').hidden=false;tick();
 $('#tour').scrollIntoView({block:'start'});
 tourTimer=setInterval(()=>{elapsed++;tick()},1000);
};
$('#next').onclick=()=>{elapsed+=12-elapsed%12;tick()};
$('#end').onclick=stopTour;
trace(presets[0][1]);chart();
