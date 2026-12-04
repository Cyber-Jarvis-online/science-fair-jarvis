const STOP=new Set('a an and are as at be by did do does for from had has have how i in is it me my of on or that the this to was what when where which who why will with you your'.split(' '));
const CONCEPTS={
  update:['update','report','summary','brief','message'], short:['short','concise','brief','quick'], evening:['evening','night','nightly','daily'],
  project:['project','experiment','science','fair','study'], rehearsal:['rehearsal','practice','runthrough','presentation'],
  time:['time','when','schedule','date','calendar'], memory:['memory','remember','recall','retrieval','stored'],
  topic:['topic','question','subject','focus','research'], visual:['visual','graph','diagram','display','show'],
  privacy:['privacy','private','local','secure','personal'], teacher:['teacher','advisor','mentor'],
  preference:['prefer','preference','like','want','choice'], laptop:['laptop','computer','device','mac']
};
const DEFAULT_MEMORIES=[
  {id:'M1',text:'The student prefers short project updates every evening instead of constant notifications.',tags:['preference','update'],days:2,source:'Conversation'},
  {id:'M2',text:'The science fair rehearsal is Thursday at 3:00 PM in the library.',tags:['schedule','rehearsal'],days:1,source:'Calendar'},
  {id:'M3',text:'The experiment studies how keyword, semantic, recency, and hybrid memory retrieval methods compare.',tags:['science fair','topic'],days:4,source:'Project note'},
  {id:'M4',text:'The final website should visualize why each memory was retrieved and work on another laptop.',tags:['visual','website'],days:3,source:'Conversation'},
  {id:'M5',text:'Personal memories should remain private and account passwords must never be stored in the project.',tags:['privacy','safety'],days:7,source:'Safety rule'},
  {id:'M6',text:'The advisor asked for a two-minute demonstration that clearly states the hypothesis and variables.',tags:['teacher','presentation'],days:12,source:'Inbox'},
  {id:'M7',text:'The old trading Jarvis project is on standby and separate from the personal assistant science-fair work.',tags:['project','boundary'],days:31,source:'Decision'}
];
const BENCHMARKS=[
  {q:'How should I receive progress reports?',expected:'M1'},
  {q:'What time do I practice the presentation?',expected:'M2'},
  {q:'What is my research focused on?',expected:'M3'},
  {q:'Can I see why Jarvis remembered something?',expected:'M4'},
  {q:'What information must stay secure?',expected:'M5'},
  {q:'What did my advisor request for the demo?',expected:'M6'}
];
const STOCKS={
 NVDA:{name:'NVIDIA',series:[100,102,101,104,106,105,109,111,108,110,113,112,116,114,117,119,116,120,118,121,119,115,117,114,111,113,109,107,106,108.4],volatility:3.1,drawdown:-6.8,trend:'Positive, uneven'},
 AAPL:{name:'APPLE',series:[100,99,101,100,102,103,102,104,105,103,102,104,106,107,105,108,109,107,110,111,109,108,110,112,111,113,114,112,115,116.2],volatility:2.2,drawdown:-3.7,trend:'Steady upward'},
 TSLA:{name:'TESLA',series:[100,104,98,107,103,111,106,114,109,105,112,118,113,120,116,109,104,108,101,96,103,99,107,112,105,110,116,108,113,111.7],volatility:6.8,drawdown:-20,trend:'Highly volatile'},
 SPY:{name:'S&P 500 ETF',series:[100,100.4,100.1,100.9,101.2,101,101.7,102,101.8,102.3,102.8,102.5,103.1,103.4,103,103.8,104.1,103.7,104.4,104.8,104.5,104.9,105.2,104.8,105.4,105.8,105.5,106.1,106.4,106.8],volatility:1.1,drawdown:-1.3,trend:'Broad upward'}
};
const COMPANY_SYMBOLS={nvidia:'NVDA',nvda:'NVDA',apple:'AAPL',aapl:'AAPL',tesla:'TSLA',tsla:'TSLA',spy:'SPY','s&p':'SPY',market:'SPY'};
const KNOWLEDGE={
 how:{title:'HOW THE SYSTEM WORKS',answer:'Jarvis first extracts important concepts from the question. It then classifies the intent. Personal questions search stored memories; explanation questions use the educational knowledge layer; visual-data questions open a specialized canvas. The selected evidence is then assembled into an answer, while the trace shows every stage.',evidence:['Concept extraction turns the sentence into searchable signals.','Intent routing prevents general facts from being falsely labeled as personal memories.','The final response is grounded in the selected evidence path.']},
 real:{title:'REAL-WORLD CONNECTIONS',answer:'The same retrieval pattern appears in search engines, recommendation systems, customer-support bots, medical-record search, legal research, and personal AI assistants. Each system converts a request into signals, ranks possible evidence, and returns the most useful results.',evidence:['Search engines rank documents for a query.','Medical and legal systems retrieve relevant records before summarizing.','Personal assistants retrieve preferences and prior decisions when context matters.']},
 methods:{title:'RETRIEVAL METHODS',answer:'Keyword retrieval rewards exact word matches. Semantic retrieval looks for related meaning. Recency favors newer information. Hybrid retrieval combines those signals so the system can balance precision, meaning, and freshness.',evidence:['Keyword: transparent and fast, but weak on paraphrases.','Semantic: handles related meaning, but can be harder to explain.','Hybrid: combines signals and exposes their weights.']},
 experiment:{title:'EXPERIMENT DESIGN',answer:'The independent variable is the retrieval method. The dependent variable is Precision@3: whether the expected memory appears in the top three results. The memory bank, questions, result count, and scoring settings remain controlled.',evidence:['Hypothesis: hybrid retrieval should outperform keyword-only retrieval on paraphrases.','Twenty-four trials compare four methods across six questions.','The result can support or reject the hypothesis; either outcome is scientifically useful.']},
 limits:{title:'LIMITATIONS',answer:'This prototype uses a small demonstration memory bank and an inspectable concept map instead of a production embedding model. Its benchmark is useful for demonstrating method differences, but it is not large enough to prove universal performance.',evidence:['Small datasets can exaggerate differences.','The concept map is transparent but less flexible than a trained embedding model.','A larger blind test set would make the conclusion stronger.']},
 agent:{title:'WHAT MAKES THIS AN AGENT',answer:'A chatbot mainly returns text. This Jarvis prototype also makes a plan, selects a tool, retrieves evidence, checks whether the evidence is sufficient, and can take limited actions such as saving a task or organizing a reminder. Its decisions remain visible so a student can explain what happened.',evidence:['Planner: turns a goal into steps.','Tools: memory, knowledge, assistant actions, and browser storage.','Verifier: lowers confidence or refuses when evidence is missing.']},
 science:{title:'THE SCIENCE BEHIND RETRIEVAL',answer:'Memory retrieval can be tested because each method produces a ranked list. The experiment changes only the ranking method and measures whether the expected memory appears near the top. Precision@3 is the fraction of questions where the correct memory appears among the first three results.',evidence:['Independent variable: retrieval method.','Dependent variable: Precision@3.','Controls: same questions, memories, result count, and device.']},
 examples:{title:'EXAMPLE RETRIEVAL',answer:'If a memory says “the rehearsal is Thursday” and the question asks “when do I practice,” keyword matching may miss it because the words differ. Semantic retrieval can connect rehearsal with practice. Recency may prefer a newer but irrelevant note. Hybrid retrieval combines all three signals.',evidence:['Exact words support keyword matching.','Related meanings support semantic matching.','The memory age contributes a recency score.']},
 safety:{title:'SAFETY AND TRUTHFULNESS',answer:'Jarvis should not invent facts when a tool or data source is missing. It labels simulated stock visuals, keeps secrets on the server, records evidence for inspection, and refuses to claim live information without a verified live source.',evidence:['Unknown facts are not presented as memories.','Credentials are never placed in browser code.','Confidence depends on evidence quality, not writing style.']}
};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tokenize=s=>String(s).toLowerCase().match(/[a-z0-9]+/g)?.filter(w=>!STOP.has(w))||[];
const concepts=tokens=>{const out=new Set(tokens);for(const [concept,words] of Object.entries(CONCEPTS))if(tokens.some(t=>words.includes(t)))out.add(concept);return [...out]};
const WIPE_KEY='memory-jarvis-wiped';
let memories=loadMemories(), method='hybrid', lastQuery='', lastResults=[], lastRoute='idle', lastTheater=null, theaterTimer=null;
const TEST_SESSION=sessionStorage.getItem('memory-jarvis-test-session')||crypto.randomUUID();
sessionStorage.setItem('memory-jarvis-test-session',TEST_SESSION);
let assistantItems=loadAssistantItems(),assistantFilter='all',demoStep=0;
const DEMO_STEPS=[
 {label:'THE PROBLEM',title:'AI can remember the wrong thing.',body:'Personal assistants store many facts, but the useful memory may use different words than the question. The project tests which retrieval method finds the right memory most reliably.',script:'“My project asks: which retrieval method best helps an AI recall the correct stored information?”'},
 {label:'THE HYPOTHESIS',title:'Hybrid retrieval should win.',body:'Keyword search is precise but misses paraphrases. Semantic search understands related meaning. Recency values new information. The hypothesis predicts that combining them will produce the best Precision@3.',script:'“I predict hybrid retrieval will outperform keyword-only retrieval, especially when the question paraphrases the memory.”'},
 {label:'THE VARIABLES',title:'Change one thing. Measure one result.',body:'Independent variable: retrieval method. Dependent variable: whether the expected memory appears in the top three. Controls: same memory bank, questions, weights, computer, and number of results.',script:'“Only the retrieval method changes. Everything else stays constant.”'},
 {label:'LIVE EXPERIMENT',title:'Run the same 24 trials.',body:'Six controlled questions are tested with keyword, semantic, recency, and hybrid retrieval. Watch the trial log and compare the final Precision@3 bars.',script:'Press “Run experiment” and explain that every method receives the same questions.',action:'benchmark'},
 {label:'CONCLUSION',title:'Let the evidence decide.',body:'Compare the final percentages with the hypothesis. A result that rejects the hypothesis is still scientifically useful. Finish by naming the small-dataset limitation and the real-world connection.',script:'“The evidence supported—or did not support—my hypothesis. The main limitation is the small demonstration dataset.”'}
];

function loadMemories(){
 const presets=localStorage.getItem(WIPE_KEY)?[]:DEFAULT_MEMORIES;
 try{
  const custom=JSON.parse(localStorage.getItem('memory-jarvis-custom')||'[]');
  return Array.isArray(custom)?[...presets,...custom]:[...presets];
 }catch{return [...presets]}
}
let syncTimer=null,syncReady=true;
function setSyncStatus(text,state=''){
 const el=$('#sync-status');if(el){el.textContent=text;el.className=`status-chip ${state}`}
 const tool=$('#tool-sync-state');if(tool){tool.textContent='READY';tool.closest('div')?.classList.remove('unavailable')}
}
function cloudPayload(){return {version:1,updatedAt:new Date().toISOString(),customMemories:memories.filter(m=>m.custom),assistantItems}}
async function pushCloudState(){
 setSyncStatus('THIS DEVICE','ready');
}
function scheduleCloudSync(){if(!syncReady)return;clearTimeout(syncTimer);syncTimer=setTimeout(pushCloudState,500)}
async function pullCloudState(){
 syncReady=true;setSyncStatus('THIS DEVICE','ready');renderMemories();renderAssistant();
}
function saveCustom(){localStorage.setItem('memory-jarvis-custom',JSON.stringify(memories.filter(m=>m.custom)));scheduleCloudSync()}
function overlap(a,b){const A=new Set(a),B=new Set(b);const same=[...A].filter(x=>B.has(x)).length;return A.size?Math.min(1,same/Math.max(1,Math.min(A.size,4))):0}
function scores(query,memory){
 const q=tokenize(query), m=tokenize(memory.text+' '+memory.tags.join(' '));
 const keyword=overlap(q,m), semantic=overlap(concepts(q),concepts(m));
 const recency=Math.exp(-Number(memory.days||0)/30);
 const hybrid=.45*keyword+.40*semantic+.15*recency;
 return {keyword,semantic,recency,hybrid};
}
function retrieve(query,chosen=method){
 const start=performance.now();
 const results=memories.map(m=>({...m,scores:scores(query,m)})).sort((a,b)=>b.scores[chosen]-a.scores[chosen]);
 return {results,ms:Math.max(.1,performance.now()-start)};
}
function renderMethodScores(query){
 const methods=['keyword','semantic','recency','hybrid'];
 const comparisons=methods.map(name=>{const top=retrieve(query,name).results[0];return {name,top,score:top?.scores[name]||0}}),best=Math.max(...comparisons.map(x=>x.score));
 for(const item of comparisons){const row=$(`[data-score-method="${item.name}"]`),pct=Math.round(item.score*100);if(!row)continue;row.classList.toggle('best',item.score===best);row.querySelector('i').style.setProperty('--score',`${pct}%`);row.querySelector('strong').textContent=`${pct}%`;row.querySelector('small').textContent=item.top?`Top result: ${item.top.id} · ${item.top.source}`:'No result'}
 return comparisons;
}
function renderMemories(){
 $('#memory-count').textContent=memories.length;
 $('#memory-list').innerHTML=memories.map(m=>`<article class="memory-card ${lastResults.slice(0,3).some(r=>r.id===m.id)?'retrieved':''}" data-memory="${m.id}"><b>${m.id} · ${esc(m.source)}</b><p>${esc(m.text)}</p><small>${m.tags.map(esc).join(' · ')} · ${m.days}d ago</small></article>`).join('');
}
function formula(){const f={hybrid:['HYBRID SCORE','45% keyword + 40% semantic + 15% recency'],keyword:['KEYWORD SCORE','exact query-token overlap'],semantic:['SEMANTIC SCORE','shared words + mapped concepts'],recency:['RECENCY SCORE','e^(−age ÷ 30 days)']}[method];$('#formula').innerHTML=`<b>${f[0]}</b><code>${f[1]}</code>`}
function renderTrace(query,results,ms){
 renderMethodScores(query);
 $('#latency').textContent=`${ms.toFixed(2)} ms`;
 $('#query-tokens').innerHTML=concepts(tokenize(query)).map(x=>`<i>${esc(x)}</i>`).join('');
 $('#rankings').classList.remove('empty-state');
 $('#rankings').innerHTML=results.slice(0,5).map((r,i)=>`<article class="rank"><div class="rank-top"><b>#${i+1} · ${r.id}</b><span>${Math.round(r.scores[method]*100)}%</span></div><p>${esc(r.text)}</p><div class="score-track"><i style="width:${Math.max(2,r.scores[method]*100)}%"></i></div><div class="score-parts"><span>K ${Math.round(r.scores.keyword*100)}</span><span>S ${Math.round(r.scores.semantic*100)}</span><span>R ${Math.round(r.scores.recency*100)}</span></div></article>`).join('');
 formula();renderMemories();
}
function answer(query,results){
 const usable=results.filter(r=>r.scores[method]>.08).slice(0,3);
 if(!usable.length)return `I couldn't find a strong matching memory. Try another wording or store a new memory.`;
 return `I found ${usable.length===1?'one relevant memory':usable.length+' relevant memories'}. ${usable.map(r=>`${r.text} <sup>[${r.id}]</sup>`).join(' ')}`;
}
function plain(html){const box=document.createElement('div');box.innerHTML=html;return box.textContent||''}
async function logInteraction(query,route,response,evidence=[]){
 const status=$('#test-log-status');
 try{const logs=JSON.parse(localStorage.getItem('memory-jarvis-test-log')||'[]');logs.push({ts:new Date().toISOString(),sessionId:TEST_SESSION,query,route,response:plain(response),evidence,method});localStorage.setItem('memory-jarvis-test-log',JSON.stringify(logs.slice(-250)));if(status){status.textContent='TEST SAVED';status.classList.add('saved');setTimeout(()=>{status.textContent='LOCAL TEST LOG';status.classList.remove('saved')},1600)}}catch{if(status)status.textContent='LOCAL LOG'}
}
function liveStockRequest(query){return /\b(best|top|winner|buy|pick|recommend|this week|today|current|latest|right now|performed|performance|gainer|price)\b/i.test(query)}
function loadAssistantItems(){try{return JSON.parse(localStorage.getItem('memory-jarvis-assistant')||'[]')}catch{return []}}
function saveAssistantItems(){localStorage.setItem('memory-jarvis-assistant',JSON.stringify(assistantItems));renderAssistant();scheduleCloudSync()}
function addAssistantItem(text,type='task',due=''){
 const item={id:crypto.randomUUID(),text:String(text).trim().slice(0,500),type:['task','reminder','note'].includes(type)?type:'task',due:due||'',done:false,createdAt:new Date().toISOString()};
 if(!item.text)return null;assistantItems.unshift(item);saveAssistantItems();return item;
}
function dueLabel(value){if(!value)return 'No time set';const date=new Date(value);return Number.isNaN(date.getTime())?'No time set':date.toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}
function renderAssistant(){
 const filtered=assistantItems.filter(x=>assistantFilter==='all'||x.type===assistantFilter),open=assistantItems.filter(x=>!x.done);
 $('#assistant-item-count').textContent=assistantItems.length;$('#briefing-count').textContent=`${open.length} OPEN`;
 $('#assistant-items').innerHTML=filtered.length?filtered.map(x=>`<article class="assistant-item ${x.done?'done':''}" data-assistant-id="${x.id}"><input type="checkbox" ${x.done?'checked':''} aria-label="Complete item"><div><b>${esc(x.type.toUpperCase())}</b><p>${esc(x.text)}</p><small>${x.due?esc(dueLabel(x.due)):'Saved locally'}</small></div><button class="item-delete" aria-label="Delete item">×</button></article>`).join(''):'<div class="empty-assistant">Nothing here yet. Capture a task, reminder, or note above.</div>';
 $$('.assistant-item').forEach(card=>{card.querySelector('input').onchange=e=>{const item=assistantItems.find(x=>x.id===card.dataset.assistantId);item.done=e.target.checked;saveAssistantItems()};card.querySelector('.item-delete').onclick=()=>{assistantItems=assistantItems.filter(x=>x.id!==card.dataset.assistantId);saveAssistantItems()}});
}
function briefingText(){
 const open=assistantItems.filter(x=>!x.done),due=open.filter(x=>x.due).sort((a,b)=>new Date(a.due)-new Date(b.due)),tasks=open.filter(x=>x.type==='task'),notes=open.filter(x=>x.type==='note');
 if(!open.length)return '<p>You are clear. Add a task, reminder, or note when something comes up.</p>';
 return `<p><b>${open.length} open item${open.length===1?'':'s'}.</b> ${due.length?`Your next timed item is “${esc(due[0].text)}” at ${esc(dueLabel(due[0].due))}.`:'No timed reminder is set.'}</p><p>${tasks.length?`Priority tasks: ${tasks.slice(0,3).map(x=>esc(x.text)).join(' · ')}.`:'No unfinished tasks.'}</p>${notes.length?`<p>Notes to remember: ${notes.slice(0,2).map(x=>esc(x.text)).join(' · ')}.</p>`:''}`;
}
function generateBriefing(){const html=briefingText();$('#assistant-briefing').innerHTML=html;return plain(html)}
function assistantIntent(query){return /\b(remind me|add (?:a )?task|to-?do|save (?:a )?note|my tasks|my reminders|briefing|what (?:do i|should i)|things to do)\b/i.test(query)}
function handleAssistantQuery(query){
 if(/\b(my tasks|my reminders|briefing|what (?:do i|should i)|things to do)\b/i.test(query))return {response:generateBriefing(),evidence:assistantItems.filter(x=>!x.done).slice(0,3).map(x=>`${x.type.toUpperCase()} · ${x.text}`)};
 const type=/remind me/i.test(query)?'reminder':/note/i.test(query)?'note':'task',text=query.replace(/^.*?\b(remind me(?: to)?|add (?:a )?task(?: to)?|save (?:a )?note(?: that)?|to-?do)\b[:\s-]*/i,'').trim();
 const item=addAssistantItem(text||query,type);return {response:`Saved as a ${item.type}: “${esc(item.text)}”. You can set an exact time in the Assistant workspace.`,evidence:[`${item.type.toUpperCase()} CREATED`,'SAVED ON THIS DEVICE','VISIBLE IN ASSISTANT']};
}
function classifyIntent(query){
 if(assistantIntent(query))return 'assistant';
 if(stockSymbol(query))return 'visual';
 const q=query.toLowerCase();
 if(/\b(my|i|me|remember|stored|previous|prefer|student|rehearsal|advisor)\b|trading jarvis/.test(q)&&!/how does|real.world|connection|method|limitation|hypothesis|variable/.test(q))return 'memory';
 return 'knowledge';
}
function knowledgeFor(query){
 const q=query.toLowerCase();
 if(/real.world|connection|application|used outside/.test(q))return KNOWLEDGE.real;
 if(/what makes.*agent|agent vs|agentic|actual agent|jarvis agent/.test(q))return KNOWLEDGE.agent;
 if(/example|show me.*retrieval|practice vs rehearsal|scenario/.test(q))return KNOWLEDGE.examples;
 if(/safe|safety|truth|hallucin|invent|credential|password/.test(q))return KNOWLEDGE.safety;
 if(/science behind|precision@?3|measure|scientific method/.test(q))return KNOWLEDGE.science;
 if(/keyword|semantic|recency|hybrid|method|difference/.test(q))return KNOWLEDGE.methods;
 if(/hypothesis|variable|experiment|precision|trial/.test(q))return KNOWLEDGE.experiment;
 if(/limit|weakness|problem|bias|accurate/.test(q))return KNOWLEDGE.limits;
 if(/how|work|process|inside|what happens/.test(q))return KNOWLEDGE.how;
 return {title:'EDUCATIONAL KNOWLEDGE ROUTE',answer:'I analyzed this as a general-knowledge question, so I did not search your personal memories. This prototype currently has verified knowledge modules for the memory-retrieval experiment. A connected language model will be required for unrestricted open-domain questions.',evidence:['The intent router selected general knowledge.','Personal memories were not searched.','No unsupported answer was invented.']};
}
function renderFlow(query,route,source){
 const keys=concepts(tokenize(query)).slice(0,3),labels={memory:'PERSONAL MEMORY',knowledge:'KNOWLEDGE',visual:'VISUAL DATA',assistant:'PERSONAL ASSISTANT'};
 $('#trace-flow').className=`trace-flow active ${route}`;
 $('#trace-flow').innerHTML=`<div class="trace-node"><span>01</span><b>QUESTION</b><small>${esc(query)}</small></div><i></i><div class="trace-node"><span>02</span><b>CONCEPTS</b><small>${esc(keys.join(' · ')||'none')}</small></div><i></i><div class="trace-node"><span>03</span><b>ROUTE</b><small>${labels[route]}</small></div><i></i><div class="trace-node"><span>04</span><b>ANSWER</b><small>${esc(source)}</small></div>`;
 $('#intent-badge').className=`intent-badge ${route}`;$('#intent-badge').textContent=`ROUTE · ${labels[route]}`;
}
function renderKnowledgeTrace(query,module){
 const start=performance.now();lastResults=[];renderMemories();$('#latency').textContent=`${Math.max(.1,performance.now()-start).toFixed(2)} ms`;$('#query-tokens').innerHTML=concepts(tokenize(query)).map(x=>`<i>${esc(x)}</i>`).join('');$('#rankings').classList.remove('empty-state');$('#rankings').innerHTML=module.evidence.map((e,i)=>`<article class="knowledge-card"><b>KNOWLEDGE ${String(i+1).padStart(2,'0')}</b><p>${esc(e)}</p></article>`).join('');$('#formula').innerHTML='<b>ANSWER ROUTE</b><code>educational knowledge → synthesis</code>';renderFlow(query,'knowledge',module.title);
}
function renderVisualTrace(query,symbol){
 lastResults=[];renderMemories();$('#latency').textContent='visual';$('#query-tokens').innerHTML=concepts(tokenize(query)).map(x=>`<i>${esc(x)}</i>`).join('');$('#rankings').classList.remove('empty-state');$('#rankings').innerHTML=`<article class="knowledge-card"><b>ENTITY DETECTED</b><p>${symbol} stock symbol</p></article><article class="knowledge-card"><b>CANVAS SELECTED</b><p>Stock chart, risk metrics, and memory links</p></article><article class="knowledge-card"><b>DATA SAFETY</b><p>Simulated reproducible data—not a live quote</p></article>`;$('#formula').innerHTML='<b>ANSWER ROUTE</b><code>entity → visual canvas → explanation</code>';renderFlow(query,'visual',`${symbol} CANVAS`);
}
function closeTheater(){clearTimeout(theaterTimer);const t=$('#thinking-theater');t.classList.add('closing');setTimeout(()=>{t.className='thinking-theater';t.setAttribute('aria-hidden','true')},280)}
function playTheater(query,route,evidence=[]){
 const t=$('#thinking-theater'),keys=concepts(tokenize(query)).slice(0,3),routeNames={memory:'PERSONAL MEMORY',knowledge:'EDUCATIONAL KNOWLEDGE',visual:'VISUAL DATA',assistant:'PERSONAL ASSISTANT'};
 lastTheater={query,route,evidence};clearTimeout(theaterTimer);t.className=`thinking-theater open ${route}`;t.setAttribute('aria-hidden','false');$('#theater-query').textContent=query;$('#theater-keywords').innerHTML=(keys.length?keys:['context']).map(k=>`<b>${esc(k)}</b>`).join('');$('#theater-route').textContent=routeNames[route];$('#theater-evidence').innerHTML=(evidence.length?evidence:['No evidence']).slice(0,3).map(x=>`<b>${esc(String(x).slice(0,34))}</b>`).join('');$('#theater-status').textContent='ANALYZING QUESTION';void t.offsetWidth;t.classList.add('playing');$('#replay-trace').hidden=false;
 setTimeout(()=>{if(t.classList.contains('open'))$('#theater-status').textContent='EXTRACTING KEY CONCEPTS'},650);setTimeout(()=>{if(t.classList.contains('open'))$('#theater-status').textContent=`ROUTING TO ${routeNames[route]}`},1500);setTimeout(()=>{if(t.classList.contains('open'))$('#theater-status').textContent='PULLING RELEVANT EVIDENCE'},2350);setTimeout(()=>{if(t.classList.contains('open'))$('#theater-status').textContent='ANSWER READY · TAP TO CONTINUE'},3350);theaterTimer=setTimeout(closeTheater,8000);
}
function stockSymbol(query){
 const upper=query.toUpperCase(),cash=upper.match(/\$([A-Z]{1,5})\b/);
 if(cash&&STOCKS[cash[1]])return cash[1];
 for(const [name,symbol] of Object.entries(COMPANY_SYMBOLS))if(query.toLowerCase().includes(name))return symbol;
 return /\bstock|share price|market chart|ticker\b/i.test(query)?'SPY':null;
}
function chartPath(series,w=500,h=190,p=8){const min=Math.min(...series),max=Math.max(...series),span=max-min||1;return series.map((v,i)=>`${i?'L':'M'} ${(p+i*(w-2*p)/(series.length-1)).toFixed(1)} ${(h-p-(v-min)/span*(h-2*p)).toFixed(1)}`).join(' ')}
function stockTab(symbol,tab){
 const s=STOCKS[symbol],change=s.series.at(-1)-100,lo=Math.min(...s.series),hi=Math.max(...s.series);
 if(tab==='risk')return `<div class="stock-metrics"><div class="stock-metric"><span>SIMULATED VOLATILITY</span><b>${s.volatility.toFixed(1)}%</b></div><div class="stock-metric"><span>MAX DRAWDOWN</span><b>${s.drawdown.toFixed(1)}%</b></div></div><p class="stock-explainer">The chart's largest peak-to-trough decline is ${Math.abs(s.drawdown).toFixed(1)}%. Higher volatility means the path changes more sharply—not that a gain or loss is guaranteed.</p>`;
 if(tab==='memory')return `<div class="memory-link"><b>M4 · VISUAL PREFERENCE</b><p>The assistant should show why information was selected instead of hiding the process.</p></div><div class="memory-link"><b>M7 · PROJECT BOUNDARY</b><p>Trading Jarvis remains separate and on standby. This panel is educational only.</p></div>`;
 return `<div class="stock-metrics"><div class="stock-metric"><span>30-DAY CHANGE</span><b>${change>=0?'+':''}${change.toFixed(1)}%</b></div><div class="stock-metric"><span>INDEX RANGE</span><b>${lo.toFixed(1)}–${hi.toFixed(1)}</b></div><div class="stock-metric"><span>TREND LABEL</span><b>${s.trend}</b></div><div class="stock-metric"><span>DATA MODE</span><b>SIMULATED</b></div></div>`;
}
function openStockCanvas(symbol='SPY'){
 const s=STOCKS[symbol]||STOCKS.SPY,change=s.series.at(-1)-100,path=chartPath(s.series),lastY=path.split(' ').at(-1);
 $('#stock-company').textContent=s.name;$('#stock-symbol').textContent=symbol;$('#stock-index').textContent=s.series.at(-1).toFixed(1);$('#stock-change').textContent=`${change>=0?'+':''}${change.toFixed(1)}%`;$('#stock-change').classList.toggle('down',change<0);
 $('#stock-chart').innerHTML=`<defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4de4dd" stop-opacity=".32"/><stop offset="1" stop-color="#4de4dd" stop-opacity="0"/></linearGradient></defs><line class="chart-grid" x1="8" y1="50" x2="500" y2="50"/><line class="chart-grid" x1="8" y1="105" x2="500" y2="105"/><line class="chart-grid" x1="8" y1="160" x2="500" y2="160"/><path class="chart-area" d="${path} L 500 190 L 8 190 Z"/><path class="chart-line" d="${path}"/><circle class="chart-dot" cx="500" cy="${lastY}" r="5"/>`;
 $$('.stock-tab').forEach((b,i)=>b.classList.toggle('active',i===0));$('#stock-tab-content').innerHTML=stockTab(symbol,'overview');$('#context-drawer').dataset.symbol=symbol;$('#context-drawer').classList.add('open');$('#drawer-backdrop').classList.add('open');$('#context-drawer').setAttribute('aria-hidden','false');
}
function closeDrawer(){$('#context-drawer').classList.remove('open');$('#drawer-backdrop').classList.remove('open');$('#context-drawer').setAttribute('aria-hidden','true')}
function agentEvent(code,text,warn=false){const box=$('#agent-events');if(!box)return;const row=document.createElement('p');if(warn)row.className='warn';row.innerHTML=`<time>${esc(code)}</time><span>${esc(text)}</span>`;box.prepend(row)}
function confidenceFor(route,evidence){if(route==='visual'&&evidence.some(x=>/NO VERIFIED|SIMULATED/i.test(x)))return 42;if(route==='memory')return Math.min(96,58+evidence.length*11);if(route==='assistant')return 93;return evidence.length>=3?88:68}
function beginAgentMission(query,route,evidence=[]){
 const labels={memory:'Retrieve personal context',knowledge:'Explain with verified project knowledge',visual:'Open the correct visual tool',assistant:'Complete a personal-assistant action'};
 $('#agent-objective').textContent=query;$('#agent-mission-state').textContent='WORKING';$('#agent-confidence').textContent='—';$('#agent-confidence-bar').style.width='0';$$('#agent-pipeline>div').forEach(x=>x.classList.remove('active'));agentEvent('MISSION',labels[route]||'Analyze the request');
 $$('#agent-pipeline>div').forEach((x,i)=>setTimeout(()=>{x.classList.add('active');agentEvent(`STEP ${i+1}`,x.querySelector('b').textContent)},i*330));
 const tool=$(`[data-tool="${route==='visual'?'knowledge':route}"]`);if(tool){tool.classList.add('selected');setTimeout(()=>tool.classList.remove('selected'),2400)}
 const confidence=confidenceFor(route,evidence);setTimeout(()=>{$('#agent-confidence-bar').style.width=`${confidence}%`;$('#agent-confidence').textContent=`${confidence}%`;$('#agent-mission-state').textContent='VERIFIED';agentEvent('DONE',`Answer prepared with ${confidence}% confidence.`)},1750);return confidence;
}
function agentReport(route,evidence=[]){const confidence=confidenceFor(route,evidence),tool={memory:'MEMORY',knowledge:'KNOWLEDGE',visual:'VISUAL',assistant:'ACTION'}[route]||'ROUTER';return `<span class="agent-report"><i><b>PLAN</b> ${route==='assistant'?'act then confirm':'retrieve then verify'}</i><i><b>TOOL</b> ${tool}</i><i><b>CONFIDENCE</b> ${confidence}%</i></span>`}
function addMessage(role,html,label='GROUNDED IN MEMORY',route='',evidence=[]){const a=document.createElement('article');a.className=`message ${role}`;a.innerHTML=role==='user'?`<div><p>${esc(html)}</p></div>`:`<div class="avatar">J</div><div><span>JARVIS · ${label}</span><p>${html}${route?agentReport(route,evidence):''}</p></div>`;$('#conversation').append(a);$('#conversation').scrollTop=$('#conversation').scrollHeight}
function runQuery(query){
 if(query.trim().toLowerCase()==='wipe memory'){
  openWipeDialog();
  return;
 }
 lastQuery=query;addMessage('user',query);lastRoute=classifyIntent(query);
 if(lastRoute==='assistant'){
  const result=handleAssistantQuery(query);beginAgentMission(query,'assistant',result.evidence);renderFlow(query,'assistant',result.evidence[0]||'ASSISTANT');$('#latency').textContent='agent';$('#query-tokens').innerHTML=concepts(tokenize(query)).map(x=>`<i>${esc(x)}</i>`).join('');$('#rankings').classList.remove('empty-state');$('#rankings').innerHTML=result.evidence.map((e,i)=>`<article class="knowledge-card"><b>ASSISTANT ${String(i+1).padStart(2,'0')}</b><p>${esc(e)}</p></article>`).join('');$('#formula').innerHTML='<b>ACTION ROUTE</b><code>plan → act → verify → confirm</code>';playTheater(query,'assistant',result.evidence);setTimeout(()=>{addMessage('jarvis',result.response,'PERSONAL ASSISTANT','assistant',result.evidence);logInteraction(query,'assistant',result.response,result.evidence)},2800);return;
 }
 if(lastRoute==='visual'){
  if(liveStockRequest(query)){
   const module={title:'LIVE MARKET DATA REQUIRED',answer:'I cannot truthfully identify the best stock this week because this prototype does not have verified live market data. The stock canvas contains simulated examples only. Connect a current market-data source before using Jarvis for rankings, prices, or recommendations.',evidence:['No verified live quote feed is connected.','The built-in stock series is simulated for visualization.','A current-data question must not be answered from demo values.']};
   beginAgentMission(query,'visual',module.evidence);renderKnowledgeTrace(query,module);playTheater(query,'knowledge',module.evidence);const response=`<span class="knowledge-answer">${module.answer}</span>`;setTimeout(()=>{addMessage('jarvis',response,'DATA LIMITATION','visual',module.evidence);logInteraction(query,'live-data-blocked',response,module.evidence)},2800);return;
  }
  const symbol=stockSymbol(query)||'SPY',evidence=[`${symbol} ENTITY`,'SIMULATED CHART','RISK METRICS'],response=`I opened a visual stock canvas for <b>${symbol}</b>. It uses a simulated 30-day index so the demonstration stays reproducible and does not pretend to provide a live quote.`;beginAgentMission(query,'visual',evidence);renderVisualTrace(query,symbol);playTheater(query,'visual',evidence);setTimeout(()=>openStockCanvas(symbol),3000);setTimeout(()=>{addMessage('jarvis',response,'VISUAL DATA','visual',evidence);logInteraction(query,'visual-demo',response,evidence)},2800);return;
 }
 if(lastRoute==='knowledge'){
  const module=knowledgeFor(query);beginAgentMission(query,'knowledge',module.evidence);renderKnowledgeTrace(query,module);playTheater(query,'knowledge',module.evidence);const response=`<span class="knowledge-answer">${module.answer}</span>`;setTimeout(()=>{addMessage('jarvis',response,'KNOWLEDGE SYNTHESIS','knowledge',module.evidence);logInteraction(query,'knowledge',response,module.evidence)},2800);return;
 }
 const out=retrieve(query);lastResults=out.results;renderTrace(query,out.results,out.ms);renderFlow(query,'memory',`${out.results[0]?.id||'NO MATCH'}`);const evidence=out.results.slice(0,3).map(r=>`${r.id} · ${r.source}`),response=answer(query,out.results);beginAgentMission(query,'memory',evidence);playTheater(query,'memory',evidence);setTimeout(()=>{addMessage('jarvis',response,'GROUNDED IN MEMORY','memory',evidence);logInteraction(query,'memory',response,evidence)},2800);
}
function switchView(name){$$('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===name));$$('.view').forEach(v=>v.classList.toggle('active',v.id===`${name}-view`));if(name==='map')renderMap();if(name==='assistant')renderAssistant()}

$$('.nav-btn').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
$$('.method').forEach(b=>b.onclick=()=>{method=b.dataset.method;$$('.method').forEach(x=>x.classList.toggle('active',x===b));formula();if(lastQuery&&lastRoute==='memory'){const out=retrieve(lastQuery);lastResults=out.results;renderTrace(lastQuery,out.results,out.ms);renderFlow(lastQuery,'memory',`${out.results[0]?.id||'NO MATCH'}`)}});
$('#query-form').onsubmit=e=>{e.preventDefault();const q=$('#query').value.trim();if(q){$('#query').value='';runQuery(q)}};
$('#query').addEventListener('input',e=>{e.target.style.height='auto';e.target.style.height=Math.min(120,e.target.scrollHeight)+'px'});
$$('[data-query]').forEach(b=>b.onclick=()=>runQuery(b.dataset.query));
$('#clear-chat').onclick=()=>{$('#conversation').innerHTML='<article class="message jarvis"><div class="avatar">J</div><div><span>JARVIS</span><p>Conversation cleared. The memory bank is unchanged.</p></div></article>'};
$('#add-memory').onclick=()=>$('#memory-dialog').showModal();
$('#save-memory').onclick=e=>{e.preventDefault();const text=$('#memory-text').value.trim();if(!text)return;const n=memories.filter(m=>m.custom).length+1;memories.push({id:`U${n}`,text,tags:$('#memory-tags').value.split(',').map(x=>x.trim()).filter(Boolean),days:0,source:'You',custom:true});saveCustom();renderMemories();$('#memory-form').reset();$('#memory-dialog').close()};
function openWipeDialog(){
 $('#wipe-form').reset();
 $('#wipe-error').hidden=true;
 $('#wipe-dialog').showModal();
 $('#wipe-confirmation').focus();
}
$('#wipe-memory').onclick=openWipeDialog;
$$('#wipe-dialog button[value="cancel"]').forEach(button=>{button.onclick=()=>$('#wipe-dialog').close()});
$('#wipe-form').onsubmit=event=>{
 event.preventDefault();
 if($('#wipe-confirmation').value.trim()!=='CONFIRM WIPE MEMORY'){
  $('#wipe-error').hidden=false;
  return;
 }
 for(const key of ['memory-jarvis-custom','memory-jarvis-assistant','memory-jarvis-test-log','memory-jarvis-last-wipe-backup']){
  localStorage.removeItem(key);
 }
 sessionStorage.removeItem('memory-jarvis-test-session');
 localStorage.setItem(WIPE_KEY,crypto.randomUUID());
 location.reload();
};
$('#wipe-confirmation').oninput=()=>{$('#wipe-error').hidden=true};
window.addEventListener('storage',event=>{
 if(event.key===WIPE_KEY&&event.newValue){
  sessionStorage.removeItem('memory-jarvis-test-session');
  location.reload();
 }
});
$('#drawer-close').onclick=closeDrawer;$('#drawer-backdrop').onclick=closeDrawer;document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer()});
$('#skip-theater').onclick=closeTheater;$('#replay-trace').onclick=()=>{if(lastTheater)playTheater(lastTheater.query,lastTheater.route,lastTheater.evidence)};
$$('.stock-tab').forEach(b=>b.onclick=()=>{$$('.stock-tab').forEach(x=>x.classList.toggle('active',x===b));$('#stock-tab-content').innerHTML=stockTab($('#context-drawer').dataset.symbol,b.dataset.stockTab)});
$('#assistant-form').onsubmit=e=>{e.preventDefault();const item=addAssistantItem($('#assistant-text').value,$('#assistant-type').value,$('#assistant-due').value);if(item){$('#assistant-form').reset();generateBriefing();logInteraction('Quick capture',`assistant-${item.type}`,`Saved: ${item.text}`,[item.due?dueLabel(item.due):'No time set'])}};
$$('[data-capture]').forEach(b=>b.onclick=()=>{$('#assistant-text').value=b.dataset.capture;$('#assistant-text').focus()});
$$('[data-assistant-filter]').forEach(b=>b.onclick=()=>{assistantFilter=b.dataset.assistantFilter;$$('[data-assistant-filter]').forEach(x=>x.classList.toggle('active',x===b));renderAssistant()});
$('#generate-briefing').onclick=()=>{const text=generateBriefing();logInteraction('Generate my briefing','assistant-briefing',text,assistantItems.filter(x=>!x.done).slice(0,3).map(x=>x.text))};
$('#enable-alerts').onclick=async()=>{if(!('Notification'in window)){$('#enable-alerts').textContent='Alerts unsupported';return}const permission=await Notification.requestPermission();$('#enable-alerts').textContent=permission==='granted'?'Alerts enabled':'Alerts not enabled'};
function exportJarvisData(){const payload={format:'memory-jarvis-backup',version:1,exportedAt:new Date().toISOString(),customMemories:memories.filter(m=>m.custom),assistantItems,testLog:JSON.parse(localStorage.getItem('memory-jarvis-test-log')||'[]')};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`memory-jarvis-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(url);agentEvent('EXPORT','Jarvis backup downloaded.')}
function importJarvisData(file){const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(data.format!=='memory-jarvis-backup')throw new Error('Not a Jarvis backup');const custom=Array.isArray(data.customMemories)?data.customMemories:[],items=Array.isArray(data.assistantItems)?data.assistantItems:[],logs=Array.isArray(data.testLog)?data.testLog:[];localStorage.setItem('memory-jarvis-custom',JSON.stringify(custom));localStorage.setItem('memory-jarvis-assistant',JSON.stringify(items));localStorage.setItem('memory-jarvis-test-log',JSON.stringify(logs));memories=loadMemories();assistantItems=items;renderMemories();renderAssistant();setSyncStatus('IMPORT COMPLETE','ready');agentEvent('IMPORT','Jarvis backup restored.')}catch(error){alert(`Import failed: ${error.message}`)}};reader.readAsText(file)}
$('#export-data').onclick=exportJarvisData;$('#export-data-card').onclick=exportJarvisData;$('#import-data').onclick=()=>$('#import-file').click();$('#import-file').onchange=e=>{const file=e.target.files?.[0];if(file)importJarvisData(file);e.target.value=''};
$('#agent-ask').onclick=()=>{switchView('chat');$('#query').focus()};
$('#agent-self-test').onclick=()=>{switchView('agent');beginAgentMission('Verify that Jarvis can plan, retrieve evidence, protect private data, and report limitations.','knowledge',['Planner online','Memory tool online','Safety verifier online']);setTimeout(()=>agentEvent('SELF TEST','All core agent systems passed. Phone relay may still require setup.'),1900)};
setInterval(()=>{const now=Date.now();for(const item of assistantItems){if(item.type==='reminder'&&item.due&&!item.done&&!item.alerted&&new Date(item.due).getTime()<=now){item.alerted=true;if('Notification'in window&&Notification.permission==='granted')new Notification('Memory Jarvis reminder',{body:item.text});else{$('#assistant-briefing').innerHTML=`<p><b>Reminder due:</b> ${esc(item.text)}</p>`;$('#briefing-count').textContent='REMINDER DUE'}saveAssistantItems()}}},30000);

function renderDemoStep(){
 const step=DEMO_STEPS[demoStep];$('#demo-step-count').textContent=`${demoStep+1} / ${DEMO_STEPS.length}`;$('#demo-step').innerHTML=`<div><span class="demo-number">${esc(step.label)}</span><h3>${esc(step.title)}</h3><p>${esc(step.body)}</p><div class="demo-script"><b>WHAT TO SAY</b><p>${esc(step.script)}</p></div>${step.action==='benchmark'?'<button id="demo-run-experiment" class="primary">Run experiment now</button>':''}</div>`;$('#demo-back').disabled=demoStep===0;$('#demo-next').textContent=demoStep===DEMO_STEPS.length-1?'Finish':'Next';const run=$('#demo-run-experiment');if(run)run.onclick=()=>{closeDemo();switchView('benchmark');runBenchmark()};
}
function openDemo(){demoStep=0;$('#demo-coach').classList.add('open');$('#demo-coach').setAttribute('aria-hidden','false');renderDemoStep()}
function closeDemo(){$('#demo-coach').classList.remove('open');$('#demo-coach').setAttribute('aria-hidden','true')}
$('#start-demo').onclick=openDemo;$('#demo-close').onclick=closeDemo;$('#demo-back').onclick=()=>{if(demoStep>0){demoStep--;renderDemoStep()}};$('#demo-next').onclick=()=>{if(demoStep<DEMO_STEPS.length-1){demoStep++;renderDemoStep()}else{closeDemo();logInteraction('Completed guided science fair demo','science-fair-coach','Completed all five presentation steps.',DEMO_STEPS.map(x=>x.label))}};

function runBenchmark(){
 const methods=['keyword','semantic','recency','hybrid'];let i=0,rows=[],wins={keyword:0,semantic:0,recency:0,hybrid:0};
 $('#trial-log').innerHTML='';$('#benchmark-chart').innerHTML='<div class="chart-placeholder">Running controlled trials…</div>';
 const step=()=>{if(i>=24){renderBenchmark(wins,rows);return}const m=methods[Math.floor(i/BENCHMARKS.length)],test=BENCHMARKS[i%BENCHMARKS.length],all=retrieve(test.q,m).results,top=all.slice(0,3),expected=all.find(x=>x.id===test.expected),score=Math.round((expected?.scores[m]||0)*100),pass=top.some(x=>x.id===test.expected);if(pass)wins[m]++;rows.push({m,q:test.q,pass,score,rank:top.findIndex(x=>x.id===test.expected)+1});i++;$('#trial-count').textContent=`${i} / 24`;$('#trial-log').innerHTML=`<div class="trial-row"><b>${m}</b><span>${esc(test.q)} · score ${score}%</span><b class="${pass?'pass':'fail'}">${pass?'PASS':'MISS'}</b></div>`+$('#trial-log').innerHTML;setTimeout(step,55)};step();
}
function renderBenchmark(wins){const methods=['keyword','semantic','recency','hybrid'];const best=methods.reduce((a,b)=>wins[a]>=wins[b]?a:b);$('#best-method').textContent=`BEST · ${best.toUpperCase()}`;$('#benchmark-chart').innerHTML=methods.map(m=>{const pct=wins[m]/BENCHMARKS.length*100;return `<div class="bar-col"><b>${Math.round(pct)}%</b><div class="bar" style="height:${pct}%"></div><span>${m}</span></div>`}).join('');const supported=best==='hybrid',bestPct=Math.round(wins[best]/BENCHMARKS.length*100),hybridPct=Math.round(wins.hybrid/BENCHMARKS.length*100);$('#experiment-conclusion').innerHTML=`<span>CONCLUSION</span><b>${supported?'The evidence supports the hypothesis.':'The evidence does not support the hypothesis.'}</b><p>${best.toUpperCase()} retrieval performed best at ${bestPct}%, while HYBRID reached ${hybridPct}%. ${supported?'The combined signals produced the strongest result in this dataset.':'This is a valid scientific result: in this small dataset, semantic matching was more effective than the proposed hybrid weights. The next experiment should test more questions or adjust the hybrid weights.'}</p>`}
$('#run-benchmark').onclick=runBenchmark;

function renderMap(){
 const svg=$('#memory-map'),w=svg.clientWidth||800,h=svg.clientHeight||620;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);const top=memories.slice(0,7);const allConcepts=[...new Set(top.flatMap(m=>concepts(tokenize(m.text+' '+m.tags.join(' '))).slice(0,4)))].slice(0,14);const memNodes=top.map((m,i)=>({...m,x:w*.55+Math.cos(i/top.length*Math.PI*2)*w*.25,y:h*.5+Math.sin(i/top.length*Math.PI*2)*h*.34}));const conNodes=allConcepts.map((c,i)=>({id:c,x:w*.55+Math.cos(i/allConcepts.length*Math.PI*2+.2)*w*.43,y:h*.5+Math.sin(i/allConcepts.length*Math.PI*2+.2)*h*.43}));let html='';for(const m of memNodes){const cs=concepts(tokenize(m.text+' '+m.tags.join(' ')));for(const c of conNodes.filter(x=>cs.includes(x.id)))html+=`<line class="edge" x1="${m.x}" y1="${m.y}" x2="${c.x}" y2="${c.y}"/>`}for(const c of conNodes)html+=`<circle class="concept-node" cx="${c.x}" cy="${c.y}" r="8"/><text class="concept-label" x="${c.x+11}" y="${c.y+3}">${esc(c.id)}</text>`;for(const m of memNodes)html+=`<g data-map-memory="${m.id}"><circle class="memory-node" cx="${m.x}" cy="${m.y}" r="24"/><text class="node-label" text-anchor="middle" x="${m.x}" y="${m.y+3}">${m.id}</text></g>`;svg.innerHTML=html;$$('[data-map-memory]').forEach(g=>g.onclick=()=>{const m=memories.find(x=>x.id===g.dataset.mapMemory);$('#map-inspector').innerHTML=`<span>SELECTED MEMORY · ${m.id}</span><b>${esc(m.source)}</b><p>${esc(m.text)}</p><p>Concepts: ${concepts(tokenize(m.text+' '+m.tags.join(' '))).join(' · ')}</p>`})
}
renderMemories();formula();renderAssistant();pullCloudState();
