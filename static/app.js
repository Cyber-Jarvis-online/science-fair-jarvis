const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const when=s=>{try{return new Date(s).toLocaleString([], {weekday:'short',hour:'numeric',minute:'2-digit'})}catch{return s}};

async function api(path,options={}){const r=await fetch(path,{headers:{'Content-Type':'application/json'},...options});const data=await r.json();if(!r.ok)throw new Error(data.error||'Request failed');return data}
function item(title,meta,cls=''){return `<div class="item ${cls}"><strong>${esc(title)}</strong><small>${esc(meta)}</small></div>`}
function speak(text){if(!('speechSynthesis'in window))return; speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text);u.rate=.96;u.pitch=.86;speechSynthesis.speak(u)}

async function load(){
 const s=await api('/api/state');
 $('#task-count').textContent=s.tasks.length; $('#event-count').textContent=s.events.length; $('#message-count').textContent=s.messages.length;
 $('#tasks').innerHTML=s.tasks.map(t=>item(`#${t.id} ${t.title}`,`${t.priority.toUpperCase()}${t.due_at?' · '+when(t.due_at):''}`,`priority-${t.priority}`)).join('')||'<p class="empty">No open tasks.</p>';
 $('#events').innerHTML=s.events.map(e=>item(e.title,`${when(e.starts_at)}${e.location?' · '+e.location:''}`)).join('')||'<p class="empty">No upcoming events.</p>';
 $('#messages').innerHTML=s.messages.map(m=>item(m.subject,`${m.sender} · ${m.importance.toUpperCase()}`,`priority-${m.importance}`)).join('')||'<p class="empty">Inbox is clear.</p>';
 $('#alerts').innerHTML=s.alerts.map(a=>`<div class="alert">ATTENTION · ${esc(a)}</div>`).join('');
 $('#briefing').textContent=s.briefing.summary;
}

async function send(){const input=$('#command');const text=input.value.trim();if(!text)return;input.value='';$('#response').textContent='Working…';try{const r=await api('/api/chat',{method:'POST',body:JSON.stringify({message:text})});$('#response').textContent=r.message;speak(r.message);if(r.refresh||r.briefing)await load()}catch(e){$('#response').textContent=e.message}}
$('#send').onclick=send;$('#command').addEventListener('keydown',e=>{if(e.key==='Enter')send()});
$('#reset').onclick=async()=>{await api('/api/demo/reset',{method:'POST',body:'{}'});$('#response').textContent='Demo data restored. I’m ready.';load()};

const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(Recognition){const rec=new Recognition();rec.lang='en-US';rec.interimResults=false;rec.onstart=()=>$('#orb').classList.add('listening');rec.onend=()=>$('#orb').classList.remove('listening');rec.onresult=e=>{$('#command').value=e.results[0][0].transcript;send()};$('#mic').onclick=()=>rec.start()}else{$('#mic').onclick=()=>{$('#response').textContent='Voice recognition is unavailable in this browser. You can still type commands.'}}
load().catch(e=>$('#response').textContent=e.message);

