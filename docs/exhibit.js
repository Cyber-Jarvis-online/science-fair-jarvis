(()=>{
'use strict';
const get=id=>document.getElementById(id);
const game=get('match');
const titles=['Keyword','Semantic','Recency','Hybrid'];
const defs=['Looks for words shared by the question and the note.','Uses a small concept map to connect terms such as practice and rehearsal.','Ranks by age alone. A new note can outrank a relevant one.','Combines word overlap (45%), concept overlap (40%) and freshness (15%).'];
const examples=[
 ['Travel','Where is my flight departing from?','An airport assistant has to recognize a gate change. The older note repeats the question more closely. Try Recency, then check whether the newest message is about the flight.',['Flight departing from gate C4.','Gate change for this flight. Go to B9.','A café near C4 is open.'],[32,1,4]],
 ['School','Where do I practice?','A school assistant needs to connect two ways of saying the same thing. Try Keyword, then Semantic. Which method finds the room?',['Rehearsal is in the library.','The library closes at six.','The art club meets in Room 12.'],[5,2,1]],
 ['Tech support','How do I reset my laptop?','A help desk has notes for several devices. Look for the note about the computer. A match for “reset” alone could send you to the wrong instructions.',['Reset the printer with its blue button.','The computer reset guide is in the support portal.','The laptop has a two-year warranty.'],[1,9,18]],
 ['Team sports','What time is hockey practice?','A team assistant has a schedule and a recent cancellation. If it only finds the schedule, it could send the whole team to an empty rink.',['Hockey practice starts at 6 PM.','Tonight’s hockey practice is canceled.','Soccer practice starts at 4 PM.'],[30,1,7]]
];
// All exhibit scores come from the lab functions. No access to the research bank.
function rank(q,notes,days,m){
 const score=scoringMethods[methods[m]];
 const ranked=notes.map((text,i)=>({id:i,text,days:days[i],score:score(tokenize(q),tokenize(text),days[i])})).sort((a,b)=>b.score-a.score);
 return {ranked,chosen:selectContext(ranked)};
}
function tags(box,labels,selected,choose){
 box.replaceChildren();
 labels.forEach((label,i)=>{
  const b=document.createElement('button');
  b.textContent=label;b.setAttribute('aria-pressed',i===selected);
  b.onclick=()=>{choose(i);box.querySelectorAll('button').forEach((x,j)=>x.setAttribute('aria-pressed',i===j))};
  box.append(b);
 });
}
function trace(box,ex,m){
 const {ranked,chosen}=rank(ex[1],ex[3],ex[4],m);
 box.innerHTML='<span class="track">'+chosen.length+' OF '+ranked.length+' SELECTED &nbsp; / &nbsp; MATCH SCORES</span>'+ranked.map(n=>{
  const kept=chosen.includes(n);
  return '<div class="bar-note '+(kept?'kept':'')+'" style="--score:'+n.score*100+'%"><span class="track">'+(kept?'✓ SELECTED':'SKIPPED')+' · '+n.score.toFixed(2)+' · '+n.days+'d ago</span>'+esc(n.text)+'</div>';
 }).join('');
}
function explorer(box,ex,initial){
 box.innerHTML='<div class="expo-tabs"></div><p></p><div></div>';
 const show=m=>{box.children[1].textContent=defs[m];trace(box.lastElementChild,ex,m)};
 tags(box.firstElementChild,titles,initial,show);show(initial);
}
function scenario(i){
 get('caseText').innerHTML='<div class="expo-appear"><span class="track">SCENARIO 0'+(i+1)+'</span><h3>'+esc(examples[i][1])+'</h3><p>'+esc(examples[i][2])+'</p></div>';
 explorer(get('caseTrace'),examples[i],0);
}
tags(get('caseTabs'),examples.map(x=>x[0]),0,scenario);scenario(0);
const lessons=[
 ['Store a memory','Give Jarvis something to find.','Choose <b>Open lab</b> to explore 40 school notes. If the bank is empty, choose <b>Load 40 school memories</b>. To add your own, switch to your original bank and choose <b>+ Add demo memory</b>. Enter one fictional fact, add optional tags, then choose <b>Store memory</b>. For the tutorial, we’ve prepared this example.','<div class="example"><span class="track">SAMPLE MEMORY</span>Rehearsal is in the library.</div><p>Keep the same memory bank for every method you compare. Use <b>Judge Mode</b> for a practice run without saving trials.</p>'],
 ['Choose a search','Where do I practice?','This is the retrieval step. Switch methods below and watch which notes would reach Jarvis. In the research lab, pick just one method per trial.','<div id="lessonTrace"></div>'],
 ['Ask Jarvis','Turn the notes into an answer.','In <b>Chat Lab</b>, select <b>Load AI</b>. Wait for “Ready”, choose Semantic and click a suggested question. The practice example below uses the tutorial notes. The model runs in a WebGPU browser and downloads about 1 GB on first use.','<div class="example"><span class="track">ILLUSTRATIVE ANSWER</span>“You’ll practice in the library.”</div><p>Check <b>Intelligence Trace</b> for the notes Jarvis received. Repeat with each other method. Each prompt starts fresh.</p>'],
 ['Check the answer','Would you give it credit?','The only fact you have is that rehearsal is in the library. Try grading this sample answer.','<div class="example">“Practice is in the library at 4 PM.”</div><div class="expo-tabs" id="quiz"></div><p id="hint" role="status"></p><p>In <b>Score trials</b>, compare each answer with your answer key. Mark correct, incorrect or abstained. Flag invented or irrelevant details separately. Export trials before wiping anything.</p>']
];
let step=0;
function lesson(i){
 step=i;
 const item=lessons[i];
 get('lesson').innerHTML='<div class="expo-appear"><span class="track">STEP 0'+(i+1)+'</span><h3>'+item[1]+'</h3><p>'+item[2]+'</p>'+item[3]+'</div>';
 if(i===1)explorer(get('lessonTrace'),examples[1],0);
 if(i===3)tags(get('quiz'),['Correct','Invented detail','Abstained'],-1,j=>get('hint').textContent=(j===1?'Exactly. ':'Look again. ')+'The note supports the location but gives no time. Mark incorrect and flag hallucination.');
 get('prevStep').disabled=i===0;
 get('nextStep').textContent=i===3?'Open lab ↗':'Next →';
 get('stepCount').textContent=(i+1)+' / 4';
 [...get('expoSteps').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
}
tags(get('expoSteps'),lessons.map((l,i)=>'0'+(i+1)+'   '+l[0]),0,lesson);
lesson(0);
function move(i){
 lesson(i);
 if(get('lesson').getBoundingClientRect().top<0)get('lesson').scrollIntoView({block:'start'});
}
get('prevStep').onclick=()=>move(step-1);
get('nextStep').onclick=()=>{if(step===3)location.hash='lab';else move(step+1)};
// The opponent uses the first selected result only, not a generated answer.
const puzzles=[
 [1,0,'Rehearsal tells us where practice takes place. The two words differ, so a literal search can miss it.'],
 [0,1,'The gate change supersedes the earlier departure notice. Gate B9 is the updated answer.'],
 [2,1,'The computer guide applies to the laptop. A reset button for the printer is irrelevant.'],
 [3,1,'The cancellation is newer than the original hockey schedule. There is no practice tonight.'],
 [4,-1,'The notes mention a robot but never give its name. The best move is to abstain.']
];
const unknown=['Robotics','What is the robot’s name?','',['The robot has six wheels.','The robotics team is named Comet.','The robot finished the course.'],[2,3,1]];
let turn=0,score=0,rival=0,deck=[],locked=false;
function shuffled(xs){
 const out=xs.slice();
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out;
}
const area=get('round');
function meter(){
 return '<div class="game-meter"><span>ROUND '+(turn+1)+' / 5</span><span>YOU '+score+' &nbsp; • &nbsp; SEARCH '+rival+'</span></div><div class="game-track"><i style="width:'+(turn+1)*20+'%"></i></div>';
}
function play(){
 turn=score=rival=0;deck=shuffled(puzzles);
 if(!game.open)game.showModal();
 round();
}
function round(){
 locked=false;
 const [id,correct,why]=deck[turn],ex=id===4?unknown:examples[id],m=turn%4;
 const first=rank(ex[1],ex[3],ex[4],m).chosen[0]?.id??-1;
 area.innerHTML=meter()+'<h3 tabindex="-1">'+esc(ex[1])+'</h3><p>Pick the best evidence or abstain if the answer is missing. You play against the top result from <b>'+titles[m]+'</b>. One point for each correct pick.</p><div id="choices"></div><div id="feedback" role="status"></div>';
 const order=[...shuffled([0,1,2]),-1];
 order.forEach((n,i)=>{
  const button=document.createElement('button');button.className='choice';
  button.innerHTML='<b>'+String.fromCharCode(65+i)+'</b><span>'+(n===-1?'Not enough evidence':esc(ex[3][n])+' <small> · '+ex[4][n]+'d ago</small>')+'</span>';
  button.onclick=()=>{
   if(locked)return;
   locked=true;
   score+=Number(n===correct);rival+=Number(first===correct);
   [...get('choices').children].forEach((el,j)=>{el.disabled=true;if(order[j]===correct)el.classList.add('hit');else if(order[j]===n)el.classList.add('miss')});
   area.querySelector('.game-meter').outerHTML=meter().split('<div class="game-track">')[0];
   get('feedback').innerHTML='<div class="example"><span class="track">'+(n===correct?'CORRECT +1':'ANSWER '+String.fromCharCode(65+order.indexOf(correct)))+' · '+titles[m].toUpperCase()+' '+(first===-1?'ABSTAINED':'PICKED '+String.fromCharCode(65+order.indexOf(first)))+'</span>'+esc(why)+'</div><button class="expo-btn" id="continueGame">'+(turn===4?'See results':'Next round')+' →</button>';
   get('continueGame').onclick=()=>{if(++turn===5)finish();else round()};
   get('continueGame').focus({preventScroll:true});
   if(get('continueGame').getBoundingClientRect().bottom>game.getBoundingClientRect().bottom)game.scrollTop=game.scrollHeight;
  };
  get('choices').append(button);
 });
 area.querySelector('h3').focus({preventScroll:true});game.scrollTop=0;
}
function finish(){
 area.innerHTML='<div class="expo-appear"><h3>'+(score>rival?'You beat the search!':score===rival?'It’s a tie.':'Search wins this round.')+'</h3><div class="tally"><em>'+score+' / 5</em></div><b>Search scored '+rival+' / 5</b><p>This compares your choices with the first retrieved note. A language model could use several notes and give a different answer. Game scores stay out of the experiment.</p><div class="expo-actions"><button class="expo-btn" id="again">Play again ↻</button><a href="judge.html" class="expo-btn line">Try Judge Mode ↗</a></div></div>';
 get('again').onclick=play;get('again').focus();game.scrollTop=0;
}
document.querySelectorAll('[data-play]').forEach(b=>b.onclick=play);
get('closeGame').onclick=()=>game.close();
// Procedural rotating knot of signal filaments. No images or external libraries.
const canvas=get('orbit'),ctx=canvas.getContext('2d'),motion=get('motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches,visible=true,frame=0,last=0,t=0,tilt=0,aim=0,lastMode=-1;
const tau=2*Math.PI,colors=['#62ffde','#8ad9ff','#bf9fff','#91ffb6'];
const knot=[];
for(let k=0;k<54;k++){
 const strand=[];
 for(let i=0;i<=200;i++){
  const a=tau*i/200,b=tau*k/54+3*a,r=1.65+.58*Math.cos(3*a)+.43*Math.cos(b);
  strand.push([r*Math.cos(2*a),r*Math.sin(2*a),.84*Math.sin(3*a)+.43*Math.sin(b)]);
 }
 knot.push(strand);
}
function paint(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 const ratio=Math.min(devicePixelRatio||1,2);
 if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 }
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 ctx.translate(w/2,h*.465);const scale=Math.min(w,h)/595;ctx.scale(scale,scale);
 const mode=Math.floor(t/5)%4,c=colors[mode];
 if(mode!==lastMode){
  const label=document.querySelector('.expo-caption span');
  label.textContent='0'+(mode+1)+' / 04  ·  '+titles[mode].toUpperCase();
  label.style.color=c;lastMode=mode;
 }
 const haze=ctx.createRadialGradient(0,0,18,0,0,285);
 haze.addColorStop(0,'#112e4c80');haze.addColorStop(.7,c+'12');haze.addColorStop(1,'#06091000');
 ctx.fillStyle=haze;ctx.fillRect(-300,-300,600,600);
 for(let i=0;i<175;i++){
  let a=i*2.4+t*.014,r=60+(i*73%243);
  ctx.fillStyle=i%3?'#80ddd656':'#a59eff9c';ctx.fillRect(Math.cos(a)*r,Math.sin(a)*r*.88,1.5,1.5);
 }
 ctx.save();ctx.rotate(t*.045);
 for(let i=0;i<120;i++){
  ctx.rotate(tau/120);ctx.fillStyle=i%10?'#88d7f557':c;ctx.fillRect(0,-260,1,i%10?3:9);
 }
 ctx.setLineDash([70,22,3,12]);ctx.strokeStyle='#85daff55';ctx.beginPath();ctx.arc(0,0,245,0,tau);ctx.stroke();ctx.restore();
 const rot=t*.16+.35,ca=Math.cos(rot),sa=Math.sin(rot),axis=.78+.25*Math.sin(t*.3)+tilt,cb=Math.cos(axis),sb=Math.sin(axis);
 const gradient=ctx.createLinearGradient(-175,-120,160,140);
 gradient.addColorStop(0,'#ac92ff');gradient.addColorStop(.48,'#65c6ff');gradient.addColorStop(1,c);
 ctx.globalCompositeOperation='lighter';
 knot.forEach((strand,k)=>{
  ctx.beginPath();let px,py;
  const pulse=(Math.floor(t*24)+k*19)%200;
  for(let i=0;i<strand.length;i++){
   const [x,y,z]=strand[i],u=x*ca-y*sa,v=x*sa+y*ca,d=v*sb+z*cb;
   const zoom=78/(1-d*.095),X=u*zoom,Y=(v*cb-z*sb)*zoom;
   if(i===pulse){px=X;py=Y}
   if(!i)ctx.moveTo(X,Y);else ctx.lineTo(X,Y);
  }
  ctx.globalAlpha=k%7?.24:.58;ctx.lineWidth=k%7?.72:1.05;ctx.strokeStyle=gradient;ctx.stroke();
  ctx.fillStyle=c;ctx.globalAlpha=.98;ctx.beginPath();ctx.arc(px,py,k%6?1.5:3,0,tau);ctx.fill();
  ctx.globalAlpha=.14;ctx.beginPath();ctx.arc(px,py,7,0,tau);ctx.fill();
 });
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}
function animate(now){
 frame=0;
 if(paused||!visible||document.hidden||game.open||!document.body.classList.contains('show-expo'))return;
 if(now-last>32){t+=Math.min(60,now-last)/1000;last=now;tilt+=(aim-tilt)*.08;paint()}
 frame=requestAnimationFrame(animate);
}
function sync(){
 motion.textContent=paused?'Play motion':'Pause motion';
 paint();if(!frame)frame=requestAnimationFrame(animate);
}
motion.onclick=()=>{paused=!paused;sync()};
canvas.onpointermove=e=>aim=(e.offsetY/canvas.clientHeight-.5)*1.2;
canvas.onpointerleave=()=>aim=0;
game.addEventListener('close',sync);
document.addEventListener('visibilitychange',sync);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}).observe(canvas);
new ResizeObserver(sync).observe(canvas);
function route(){
 const hash=location.hash;
 const show=hash==='#lab'?false:['#exhibit','#tutorial','#applications'].includes(hash)||new URLSearchParams(location.search).get('release')==='trial-wipe';
 document.body.classList.toggle('show-expo',show);
 if(!show&&game.open)game.close();
 if(show&&hash&&get(hash.slice(1)))get(hash.slice(1)).scrollIntoView();
 else if(hash==='#lab')window.scrollTo(0,0);
 sync();
}
window.addEventListener('hashchange',route);route();
})();
