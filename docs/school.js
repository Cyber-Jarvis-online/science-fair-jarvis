// Fictional research corpus. Each line is a separate observation in supplied order.
const SCHOOL_GROUPS = [
 ['Science fair', [
  'The science fair project is due on December 18',
  'The science fair project presentation will be on December 21 at 3:00 PM',
  'The science fair topic is environmental science',
  'Jack’s science fair project subtopic is pollution',
  'Jack’s group changed their subtopic to deforestation because too many groups were doing pollution for their science fair project',
  'The science fair project presentation is in the main gym',
  'Jack’s science fair project group includes Jack, Andrew, and Douglas',
  'The science fair due date has been moved to December 20',
  'The science fair project presentation has been moved to December 22 at 1:00 PM',
  'Douglas will not be available for the science fair presentation because he has a meeting'
 ]],
 ['Football', [
  'The school football stadium has 3,000 seats',
  'The school football team is very good because their head coach used to be a professional football player',
  'The football stadium was renovated to have 8,000 seats and the renovation took 9 months to complete',
  'The school football team won their first championship in 2008',
  'The school football team won their second championship in 2020',
  'The football team’s best player is Micheal',
  'Micheal is number 22 on the football team and he plays quarterback',
  'Micheal asked for green football cleats for his birthday',
  'The green cleats can be bought at the athletics store or can be found in the equipment room at the school',
  'The head coach of the football team knows where the equipment room is'
 ]],
 ['Robotics', [
  'The robotics robot assembly will be next monday',
  'The white hard drive controls the robot camera and is needed for the robot assembly',
  'The blue hard drive is required to control the robot movement and is needed for the robot assembly',
  'The assembly will be in room 201',
  'The hard drives box can be found in room 205',
  'Ms. Jackson moved the hard drives to the teachers lounge in the Library',
  'The robotics robot assembly has been delayed by two days',
  'The robot is missing a motor',
  'Motor parts include wires, a wheel, and a purple drive',
  'The purple drive controls the rpm of the motor'
 ]],
 ['Museum trip', [
  "The school's history museum field trip was originally scheduled for April 12",
  "The school's history museum field trip has been rescheduled to April 15",
  'The students were supposed to travel to the museum by school bus',
  'The students will now travel to the museum by train instead',
  'The museum visit was originally scheduled to begin at 10:00 AM',
  'The museum visit will now begin at 11:30 AM instead',
  'Sarah is responsible for organizing the students into groups before they enter the museum',
  'The students were originally going to eat lunch in the museum cafeteria',
  "The students will now eat lunch in the museum's outdoor picnic area",
  "Mr. Thompson is responsible for collecting the students' money for the field trip"
 ]]
];
const SCHOOL_MEMORIES=SCHOOL_GROUPS.flatMap(([source,lines])=>lines.map(text=>({source,text})))
 .map(({source,text},i)=>({id:'S'+String(i+1).padStart(2,'0'),source,text,tags:[],days:39-i}));
const SCHOOL_MODE='jarvis-school-choice-v1';
function schoolActive(){
 const saved=localStorage.getItem(SCHOOL_MODE);
 if(saved)return saved==='school';
 return !localStorage.getItem('memory-jarvis-wiped')&&new URLSearchParams(location.search).get('release')==='trial-wipe';
}
function setupBank(){
 const active=schoolActive();
 $('#bank-toggle').textContent=active?'Switch to my original bank':'Load 40 school memories';
 $('#bank-toggle').onclick=()=>{
  if(busy)return;
  localStorage.setItem(SCHOOL_MODE,active?'personal':'school');
  location.reload();
 };
 if(!active)return;
 $('#bank-info').textContent='School set · 10 notes per topic. S01 is oldest, S40 newest. Recency uses one simulated day per step, so the museum notes rank first. Switch banks to edit your own notes.';
 $('#bank-title').textContent='SCHOOL BANK';
 $('.chat-head .kicker').textContent='SCHOOL BANK  /  40 NOTES';
 $('#add-memory').hidden=true;
 $('#import-data').hidden=true;
 $('#export-data').hidden=true;
 $('#export-data-card').hidden=true;
 $('#wipe-memory').textContent='Wipe local trial data';
 $('#wipe-form .aside-copy').textContent='This clears your original custom memories, all local trial results and assistant items, and unloads the school set. The bank stays empty until you add or load notes.';
 const samples=[
  ['Fair due date','When is the science fair project due now?'],
  ['Stadium','How many seats does the football stadium have now?'],
  ['Robot camera','Which hard drive controls the robot camera?'],
  ['Museum trip','How will the students travel to the museum?']
 ];
 $$('#suggestions button').forEach((b,i)=>{b.textContent=samples[i][0];b.dataset.query=samples[i][1]});
 $('#map-group').hidden=false;
 $('#map-group').onchange=()=>{renderMap();$('#map-inspector').textContent='Choose a memory in this topic.'};
 $('#run-benchmark').textContent='Demo needs original bank';
 $('#run-benchmark').disabled=true;
}
