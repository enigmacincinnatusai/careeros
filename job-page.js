/* Full-screen job page: job + analysis on one tab, CV builder with live preview on the other. */
const jp={id:null,tab:"job",editing:false,cv:null,dirty:false};
const jpJob=()=>(state.cache.opportunities||[]).find(x=>x.id===jp.id);
const jpRich=t=>esc(t).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>");

async function openJobPage(id,tab){
 await allTables(["opportunities","experiences","evidence","cv_profiles","skills","projects","companies"]);
 if(!(state.cache.opportunities||[]).some(x=>x.id===id))return;
 Object.assign(jp,{id,tab:tab||"job",editing:false,dirty:false,cv:null});
 jp.cv=jpInitialCv(jpJob());
 jpRender();
}
jobDetail=id=>openJobPage(id,"job");
openStudioForJob=id=>openJobPage(id,"cv");

function jpClose(){
 if(jp.dirty&&!confirm("Leave without saving your CV changes?"))return;
 $("modal-root").innerHTML="";document.body.classList.remove("jp-open");go(state.page);
}

// Each bullet can carry a default heading and wordings per job direction (evidence.metadata).
const jpWordings={full:"Full",customer:"Customer success",sales:"Sales",product:"Product"};
const jpDirection=name=>/customer|account|adoption/i.test(name||"")?"customer":/sales|partner/i.test(name||"")?"sales":/product|commerce/i.test(name||"")?"product":"full";
const jpWording=(e,key)=>e.metadata?.versions?.[key]??(key==="full"?e.title:null);

// The three CV formats: each changes the order of the whole document and its accent colour.
const jpFormats={
 classic:{label:"Classic",hint:"Experience, then skills, then projects",color:"#1F3864"},
 partnerships:{label:"Partnerships First",hint:"Skills, then experience, then projects",color:"#A54D1B"},
 projects:{label:"Projects First",hint:"Projects, skills, own ventures, then career history",color:"#246044"}
};
const jpOwnWork=x=>/etsy|independent|freelance|own shop|online store/i.test([x.title,x.organization].join(" "));
const jpProjects=()=>(state.cache.projects||[]).filter(p=>p.verification_status!=="not_for_cv");
const jpProjectText=p=>jp.cv.projectCopy[p.id]??p.description??"";
const jpSkills=()=>(state.cache.skills||[]).filter(s=>String(s.description||"").trim());
function jpOverlap(j,text){const jd=new Set(tokenize([j.title,j.job_description||j.description].join(" ")));return new Set(tokenize(text).filter(t=>jd.has(t))).size}
const jpByOverlap=(j,list)=>[...list].sort((a,b)=>jpOverlap(j,b.name+" "+(b.description||""))-jpOverlap(j,a.name+" "+(a.description||"")));
// Used when Projects First has no saved choice: finished entries only, closest to the job first.
const jpSuggestProjects=j=>jpByOverlap(j,jpProjects().filter(p=>p.description&&p.status!=="needs_details")).slice(0,3).map(p=>p.id);

function jpInitialCv(j){
 const saved=j.fit_assessment?.cv_draft,prepared=deepOf(j)?.cv;
 const evidence=(state.cache.evidence||[]).filter(usableInCv);
 const profiles=state.cache.cv_profiles||[];
 const profile=profiles.find(p=>p.name===deepOf(j)?.best_cv_profile)||studioProfileRanking(profiles,j,evidence)[0]||{};
 let ids=(saved||prepared)?.evidence_ids;
 if(!ids){
  const ranked=matchJob(j).evidence;
  ids=(state.cache.experiences||[]).filter(x=>x.experience_type!=="education")
   .sort((a,b)=>String(b.start_date||"").localeCompare(String(a.start_date||""))).slice(0,5)
   .flatMap(x=>ranked.filter(e=>e.experience_id===x.id).slice(0,2).map(e=>e.id));
 }
 const direction=jpDirection(profile.name),byDefault={},heading={};
 evidence.forEach(e=>{const text=e.metadata?.versions?.[direction]??e.metadata?.versions?.full;if(text)byDefault[e.id]=text;if(e.metadata?.direction)heading[e.id]=e.metadata.direction});
 const format=jpFormats[saved?.format]?saved.format:recommendedCvTemplate(profile);
 const usePrepared=saved?.use_prepared_skills??true;
 return {
  format,usePrepared,
  projects:saved?.projects??(format==="projects"?jpSuggestProjects(j):[]),
  projectCopy:{...(saved?.project_copy||{})},
  skills:saved?.skills??(prepared?.core_skills?.length?[]:jpByOverlap(j,jpSkills()).slice(0,4).map(s=>s.name)),
  headline:saved?.headline||prepared?.headline||profile.headline||"",
  summary:saved?.summary??prepared?.summary??profile.summary??"",
  ids:ids.filter(id=>evidence.some(e=>e.id===id)),
  copy:{...byDefault,...(prepared?.bullet_copy||{}),...(saved?.bullet_copy||{})},
  group:{...heading,...(saved?.groups||prepared?.groups||{})}
 };
}

function jpContact(){
 const own=cvDetails();
 const fallback=(state.cache.opportunities||[]).map(x=>x.fit_assessment?.deep?.cv?.header).find(Boolean)||{};
 const pick=k=>own[k]||fallback[k]||"";
 return Object.fromEntries(["name","email","phone","location","link","languages","education"].map(k=>[k,pick(k)]));
}

function jpBlocks(){
 const j=jpJob(),c=jpContact(),prepared=deepOf(j)?.cv||{},out=[];
 const add=(k,t,extra)=>out.push({k,t,...extra});
 add("name",c.name||"Your name");
 if(jp.cv.headline)add("tag",jp.cv.headline);
 add("contact",[c.location,c.email||state.user?.email,c.phone].filter(Boolean).join(" | "));
 if(c.link)add("contact",c.link);
 if(jp.cv.summary){add("h","Profile");add("p",jp.cv.summary)}
 const evidence=state.cache.evidence||[],experiences=state.cache.experiences||[];
 const picked=jp.cv.ids.map(id=>evidence.find(e=>e.id===id)).filter(Boolean);
 const byDate=(a,b)=>String(b.start_date||"").localeCompare(String(a.start_date||""));
 const roles=experiences.filter(x=>x.experience_type!=="education"&&picked.some(e=>e.experience_id===x.id)).sort(byDate);
 const addRoles=(heading,list)=>{
  if(list.length)add("h",heading);
  list.forEach(x=>{
   add("job","",{org:x.organization||x.title,dates:cvDates(x)});
   if(x.organization&&x.title)add("title",x.title,{loc:x.location||""});
   const about=prepared.desc?.[x.id]??x.summary;if(about)add("desc",about);
   const clusters=jpClusters(x.id),headed=clusters.reduce((a,c)=>a+c.items.length,0)>=3;
   clusters.forEach(c=>{if(headed&&c.label)add("sub",c.label);c.items.forEach(e=>add("b",jp.cv.copy[e.id]??e.title,{id:e.id}))});
  });
 };
 const addSkills=()=>{
  const groups=jp.cv.usePrepared?prepared.core_skills||[]:[];
  const own=jp.cv.skills.map(n=>jpSkills().find(s=>s.name===n)).filter(Boolean);
  const tools=jp.cv.usePrepared?prepared.tools:"";
  if(!groups.length&&!own.length&&!tools)return;
  add("h","Core Skills");
  if(groups.length)add("cols","",{groups});
  own.forEach(s=>add("b","**"+s.name+"**: "+s.description));
  if(tools)add("kv",tools,{l:"Tools:"});
 };
 const addProjects=()=>{
  const list=jp.cv.projects.map(id=>jpProjects().find(p=>p.id===id)).filter(Boolean);
  if(list.length)add("h","Selected Projects");
  list.forEach(p=>{
   add("proj","",{name:p.name,date:cvDates(p)});
   jpProjectText(p).split("\n").map(t=>t.trim()).filter(Boolean).forEach(t=>add("b",t));
  });
 };
 if(jp.cv.format==="projects"){
  addProjects();addSkills();
  addRoles("Ventures & Independent Work",roles.filter(jpOwnWork));
  addRoles("Career History",roles.filter(x=>!jpOwnWork(x)));
 }else if(jp.cv.format==="partnerships"){addSkills();addRoles("Professional Experience",roles);addProjects()}
 else{addRoles("Professional Experience",roles);addSkills();addProjects()}
 const school=experiences.filter(x=>x.experience_type==="education").sort(byDate);
 const typed=String(c.education||"").split("\n").filter(Boolean);
 if(typed.length||school.length){add("h","Education");
  if(typed.length)typed.forEach(t=>add("b",t));
  else school.forEach(x=>{add("job","",{org:x.organization||x.title,dates:cvDates(x)});if(x.organization)add("title",x.title,{loc:""})});
 }
 if(c.languages){add("h","Languages");add("p",String(c.languages).split("\n").filter(Boolean).join(" | "))}
 return out;
}

function jpSheet(blocks){
 return blocks.map(b=>{
  if(b.k==="proj")return '<div class="j"><span>'+esc(b.name)+"</span><span>"+esc(b.date||"")+"</span></div>";
  if(b.k==="name")return "<h1>"+esc(b.t)+"</h1>";
  if(b.k==="tag")return '<div class="tg">'+esc(b.t)+"</div>";
  if(b.k==="contact")return '<div class="ct">'+esc(b.t)+"</div>";
  if(b.k==="h")return "<h4>"+esc(b.t)+"</h4>";
  if(b.k==="cols")return '<div class="cols" style="grid-template-columns:repeat('+Math.min(4,b.groups.length)+',1fr)">'+b.groups.map(g=>"<div><b>"+esc(g.l)+"</b>"+g.kw.map(k=>'<div class="bu">'+esc(k)+"</div>").join("")+"</div>").join("")+"</div>";
  if(b.k==="kv")return "<p><b>"+esc(b.l)+"</b> "+esc(b.t)+"</p>";
  if(b.k==="job")return '<div class="j"><span>'+esc(b.org)+"</span><span>"+esc(b.dates)+"</span></div>";
  if(b.k==="title")return '<div class="tt">'+esc(b.t)+(b.loc?" <i>| "+esc(b.loc)+"</i>":"")+"</div>";
  if(b.k==="desc")return '<div class="ds">'+esc(b.t)+"</div>";
  if(b.k==="sub")return '<div class="sb">'+esc(b.t)+"</div>";
  if(b.k==="b")return '<div class="bu">'+jpRich(b.t)+"</div>";
  return "<p>"+esc(b.t)+"</p>";
 }).join("");
}
// Text shrinks only a little (9pt body never goes below about 8.5pt). Beyond that, cut content instead.
function jpPdf(){
 const blocks=jpBlocks(),who=jpContact().name||"CV";let r;
 const max=deepOf(jpJob())?.cv?.max_pages||2;
 for(const scale of [1,.97,.94]){r=buildCvPdf(blocks,who,scale,jpFormats[jp.cv.format].color);if(r.pages<=max)break}
 return {...r,max};
}
function jpRefreshPreview(){
 const sheet=$("jp-sheet");sheet.style.setProperty("--cv-ac",jpFormats[jp.cv.format].color);
 sheet.innerHTML=jpSheet(jpBlocks());
 const {pages,max}=jpPdf(),label=$("jp-pages");
 label.textContent="PDF: "+pages+(pages===1?" page":" pages")+(pages>max?" (limit "+max+"): untick a bullet, skill or project":"");
 label.classList.toggle("jp-over",pages>max);
}

function jpJobTab(j){
 const text=j.job_description||j.description||"";
 const input=(k,label,area)=>'<div class="field"><label for="jp-'+k+'">'+label+"</label>"+(area?'<textarea id="jp-'+k+'" rows="'+area+'">'+esc(j[k]||"")+"</textarea>":'<input id="jp-'+k+'" value="'+esc(j[k]||"")+'">')+"</div>";
 const left=jp.editing
  ?'<h2>Edit this job</h2>'+input("title","Job title")+input("company","Company")+input("location","Location")+input("url","Job link")+input("job_description","Job ad",22)+input("notes","Your notes",4)+'<div class="button-row"><button class="button primary" id="jp-save-job">Save job</button><button class="button" id="jp-cancel">Cancel</button></div>'
  :'<div class="jp-head"><h2>Job ad</h2><button class="button small" id="jp-edit">Edit</button></div>'+(text.length<650?'<div class="job-source-warning"><strong>Only a short note is saved.</strong><p>Press Edit and paste the full advert.</p></div>':"")+'<div class="jp-text">'+esc(text)+"</div>"+(j.notes?"<h3>Your notes</h3><p>"+esc(j.notes)+"</p>":"");
 const right=deepOf(j)?analysisPanel(j):'<h2>Not analysed yet</h2><p>Get what they want, must / should / plus, blockers, your proof and a CV draft. It takes about a minute.</p><button class="button primary" id="jp-analyse">Analyse this job</button><p id="jp-analyse-note" class="jp-hint"></p>';
 const co=(state.cache.companies||[]).find(c=>c.id===j.company_id);
 const about=co?'<h2>About '+esc(co.name)+'</h2>'+companyAbout(co)+'<hr>':"";
 return '<section class="jp-col card">'+left+'</section><section class="jp-col card">'+about+right+"</section>";
}

const jpWhy=id=>(deepOf(jpJob())?.requirements||[]).filter(r=>(r.evidence_ids||[]).includes(id)).map(r=>r.requirement).join("; ");

// Picked bullets of one job, in CV order, clustered by their heading ("" = no heading).
function jpClusters(xid){
 const evidence=state.cache.evidence||[],out=[];
 jp.cv.ids.forEach(id=>{const e=evidence.find(v=>v.id===id);if(!e||e.experience_id!==xid)return;
  const label=jp.cv.group[id]||"";let c=out.find(v=>v.label===label);if(!c)out.push(c={label,items:[]});c.items.push(e)});
 return out;
}
function jpSetOrder(clusters){
 const ids=clusters.flatMap(c=>c.items.map(e=>e.id));
 jp.cv.ids=[...jp.cv.ids.filter(id=>!ids.includes(id)),...ids];
}
const jpSwap=(list,i,step)=>{const k=i+step;if(i<0||k<0||k>=list.length)return false;[list[i],list[k]]=[list[k],list[i]];return true};
function jpMove(xid,ci,bi,step){
 const clusters=jpClusters(xid);
 if(!jpSwap(bi<0?clusters:clusters[ci].items,bi<0?ci:bi,step))return;
 jpSetOrder(clusters);jp.dirty=true;jpRender();
}
const jpArrows=(data,first,last,what)=>'<span class="jp-arrows"><button type="button" class="button small" data-jp-move="'+data+':-1" '+(first?"disabled":"")+' aria-label="Move '+what+' up">↑</button><button type="button" class="button small" data-jp-move="'+data+':1" '+(last?"disabled":"")+' aria-label="Move '+what+' down">↓</button></span>';

function jpPicker(e){
 if(!e.metadata?.versions)return "";
 const now=jp.cv.copy[e.id]??e.title,keys=Object.keys(jpWordings).filter(k=>jpWording(e,k)!=null),current=keys.find(k=>jpWording(e,k)===now);
 return '<label class="jp-under">Wording <select data-jp-wording="'+e.id+'">'+(current?"":'<option value="" selected>Your own edit</option>')+keys.map(k=>'<option value="'+k+'" '+(k===current?"selected":"")+">"+jpWordings[k]+"</option>").join("")+"</select></label>";
}

// The advert stays visible while the CV is edited.
function jpAdColumn(j){
 const levels=(deepOf(j)?.discourse?.levels||[]);
 const needs=["must","should","plus"].map(l=>{const x=levels.filter(v=>v.level===l);return x.length?"<p><b>"+l[0].toUpperCase()+l.slice(1)+":</b> "+x.map(v=>esc(v.need)).join("; ")+"</p>":""}).join("");
 const text=j.job_description||j.description||"";
 return '<section class="jp-col card"><h2>Job ad</h2>'+(needs?'<div class="jp-notes">'+needs+"</div>":"")+(text.length<650?'<div class="job-source-warning"><strong>The full advert is not saved.</strong><p>Go to tab 1, press Edit and paste it.</p></div>':"")+'<div class="jp-text">'+esc(text)+"</div></section>";
}

function jpCvTab(){
 const c=jpContact(),evidence=(state.cache.evidence||[]).filter(usableInCv);
 const roles=(state.cache.experiences||[]).filter(x=>x.experience_type!=="education").sort((a,b)=>String(b.start_date||"").localeCompare(String(a.start_date||"")));
 const groups=roles.map(x=>{
  const items=evidence.filter(e=>e.experience_id===x.id);if(!items.length)return "";
  const clusters=jpClusters(x.id),n=clusters.reduce((a,c)=>a+c.items.length,0);
  const labels=clusters.map(c=>c.label).filter(Boolean),listId="jp-g-"+x.id;
  const used=clusters.map((c,ci)=>
   (c.label?'<div class="jp-group"><input data-jp-rename="'+x.id+":"+ci+'" value="'+esc(c.label)+'" aria-label="Heading">'+jpArrows(x.id+":"+ci+":-1",ci===0,ci===clusters.length-1,"heading")+"</div>":"")+
   c.items.map((e,bi)=>'<div class="jp-bullet"><input type="checkbox" data-jp-ev="'+e.id+'" checked aria-label="Use this bullet"><div class="jp-edit-bullet"><textarea data-jp-copy="'+e.id+'" rows="3">'+esc(jp.cv.copy[e.id]??e.title)+'</textarea>'+jpPicker(e)+'<label class="jp-under">Heading <input list="'+listId+'" data-jp-group="'+e.id+'" value="'+esc(c.label)+'" placeholder="none"></label>'+(jpWhy(e.id)?'<div class="jp-why">Picked for: '+esc(jpWhy(e.id))+"</div>":"")+"</div>"+jpArrows(x.id+":"+ci+":"+bi,bi===0,bi===c.items.length-1,"bullet")+"</div>").join("")).join("");
  const unused=items.filter(e=>!jp.cv.ids.includes(e.id)).map(e=>'<div class="jp-bullet"><input type="checkbox" data-jp-ev="'+e.id+'" aria-label="Use this bullet"><span>'+jpRich(e.title)+"</span></div>").join("");
  return '<details class="jp-role" '+(n?"open":"")+"><summary>"+esc(x.organization||x.title)+' <span class="tag">'+n+' used</span></summary><datalist id="'+listId+'">'+labels.map(l=>'<option value="'+esc(l)+'">').join("")+"</datalist>"+used+(unused?'<div class="jp-unused">Not used</div>'+unused:"")+"</details>";
 }).join("");
 const formats='<div class="jp-formats" role="group" aria-label="CV format">'+Object.entries(jpFormats).map(([k,f])=>'<button type="button" class="jp-format '+(jp.cv.format===k?"active":"")+'" aria-pressed="'+(jp.cv.format===k)+'" data-jp-format="'+k+'"><strong>'+f.label+"</strong><span>"+f.hint+"</span></button>").join("")+"</div>";
 const projects=jpProjects().map(p=>{const used=jp.cv.projects.includes(p.id);
  return '<div class="jp-bullet"><input type="checkbox" data-jp-project="'+p.id+'" '+(used?"checked":"")+' aria-label="Use '+esc(p.name)+'"><div class="jp-edit-bullet"><strong>'+esc(p.name)+"</strong>"+(p.status==="needs_details"?'<div class="jp-why">Details still missing: check the text before using it</div>':"")+(used?'<textarea data-jp-project-copy="'+p.id+'" rows="3">'+esc(jpProjectText(p))+"</textarea>":"")+"</div></div>"}).join("");
 const prepared=deepOf(jpJob())?.cv;
 const skills=(prepared?.core_skills?.length?'<div class="jp-bullet"><input type="checkbox" id="jp-prepared" '+(jp.cv.usePrepared?"checked":"")+' aria-label="Use prepared skills"><span>Skill groups and tools prepared for this job</span></div>':"")+
  jpSkills().map(s=>'<div class="jp-bullet"><input type="checkbox" data-jp-skill="'+esc(s.name)+'" '+(jp.cv.skills.includes(s.name)?"checked":"")+' aria-label="Use '+esc(s.name)+'"><span><b>'+esc(s.name)+"</b>: "+esc(s.description)+"</span></div>").join("");
 const extras='<details class="jp-role" data-jp-open="projects"><summary>Projects <span class="tag">'+jp.cv.projects.length+' used</span></summary>'+projects+'</details><details class="jp-role" data-jp-open="skills"><summary>Skills</summary>'+skills+"</details>";
 const detail=(k,label,area)=>'<div class="field"><label>'+label+"</label>"+(area?'<textarea data-jp-me="'+k+'" rows="3">'+esc(c[k])+"</textarea>":'<input data-jp-me="'+k+'" value="'+esc(c[k])+'">')+"</div>";
 const notes=deepOf(jpJob())?.cv?.notes||[];
 return jpAdColumn(jpJob())+'<section class="jp-col card"><h2>Your CV for this job</h2><button class="button primary" id="jp-analyse">Write this CV for me</button><p id="jp-analyse-note" class="jp-hint"></p>'+(notes.length?'<div class="jp-notes"><strong>Why these picks</strong><ul>'+notes.map(n=>"<li>"+esc(n)+"</li>").join("")+"</ul></div>":"")+formats+'<div class="field"><label>Headline</label><input id="jp-headline" value="'+esc(jp.cv.headline)+'"></div><div class="field"><label>Summary</label><textarea id="jp-summary" rows="5">'+esc(jp.cv.summary)+"</textarea></div><h3>Bullets</h3><p class=\"jp-hint\">Tick to add, edit the text directly, use ↑ ↓ to change the order. Type a heading under a bullet to group it. Text between ** ** prints in bold.</p>"+groups+extras+
  '<details class="jp-role"><summary>Name and contact</summary>'+detail("name","Name")+detail("email","Email")+detail("phone","Phone")+detail("location","Location")+detail("link","Links")+detail("languages","Languages",true)+detail("education","Education (leave empty to use your career library)",true)+'<button class="button" id="jp-save-me">Save contact details</button></details></section>'+
  '<section class="jp-col jp-preview"><div class="jp-bar"><button class="button primary" id="jp-download">Download PDF</button><button class="button" id="jp-save-cv">Save CV</button><span id="jp-pages"></span></div><div class="jp-sheet" id="jp-sheet"></div></section>';
}

function jpRender(){
 const j=jpJob(),a=deepOf(j),keep=[...document.querySelectorAll(".jp-col")].map(x=>x.scrollTop);
 const opened=[...document.querySelectorAll("[data-jp-open][open]")].map(x=>x.dataset.jpOpen);
 document.body.classList.add("jp-open");
 $("modal-root").innerHTML='<div class="jp"><header class="jp-top"><button class="button" id="jp-back">← Back</button><div class="jp-title"><strong>'+esc(j.title)+"</strong><span>"+esc([j.company,j.location].filter(Boolean).join(" · "))+"</span></div>"+(a?.verdict?verdictTag(a.verdict):"")+
  '<nav class="jp-tabs"><button class="tab '+(jp.tab==="job"?"active":"")+'" data-jp-tab="job">1. Job & analysis</button><button class="tab '+(jp.tab==="cv"?"active":"")+'" data-jp-tab="cv">2. CV</button></nav>'+
  '<select id="jp-status" aria-label="Status">'+jobStatuses.map(s=>'<option value="'+s+'" '+(normalizeOpportunityStatus(j.status)===s?"selected":"")+">"+opportunityStatusLabel(s)+"</option>").join("")+"</select>"+
  (/^https?:\/\//i.test(j.url||"")?'<a class="button" href="'+esc(j.url)+'" target="_blank" rel="noopener">Open ad ↗</a>':"")+
  '</header><main class="jp-body'+(jp.tab==="cv"?" jp-three":"")+'">'+(jp.tab==="job"?jpJobTab(j):jpCvTab())+"</main></div>";
 document.querySelectorAll(".jp-col").forEach((x,i)=>x.scrollTop=keep[i]||0);
 opened.forEach(k=>{const x=document.querySelector('[data-jp-open="'+k+'"]');if(x)x.open=true});
 jpBind();
 if(jp.tab==="cv")jpRefreshPreview();
}

async function jpUpdateJob(patch){
 const {error}=await db.from("opportunities").update(patch).eq("id",jp.id);
 if(error){toast(error.message);return false}
 Object.assign(jpJob(),patch);return true;
}
async function jpSaveCv(){
 const draft={headline:jp.cv.headline,summary:jp.cv.summary,evidence_ids:jp.cv.ids,bullet_copy:jp.cv.copy,groups:jp.cv.group,format:jp.cv.format,projects:jp.cv.projects,project_copy:jp.cv.projectCopy,skills:jp.cv.skills,use_prepared_skills:jp.cv.usePrepared};
 const ok=await jpUpdateJob({fit_assessment:{...(jpJob().fit_assessment||{}),cv_draft:draft}});
 if(ok){jp.dirty=false;toast("CV saved for this job")}
 return ok;
}

function jpBind(){
 const on=(id,fn,ev)=>{const x=$(id);if(x)x[ev||"onclick"]=fn};
 on("jp-back",jpClose);
 on("jp-analyse",async()=>{
  const writing=jp.tab==="cv";
  if(writing&&(jp.dirty||jpJob().fit_assessment?.cv_draft)&&!confirm("Replace the CV text on this page with a new draft?"))return;
  const button=$("jp-analyse"),note=$("jp-analyse-note"),id=jp.id;button.disabled=true;note.textContent="Reading the ad…";
  const {data,error}=await db.functions.invoke("analyse-job",{body:{job_id:id}});
  if(error||!data?.deep){let message=error?.message||"Something went wrong.";try{message=(await error.context.json()).error||message}catch{}note.textContent=message;button.disabled=false;return}
  const job=(state.cache.opportunities||[]).find(x=>x.id===id);job.fit_assessment={...(job.fit_assessment||{}),deep:data.deep};
  if(jp.id===id&&document.body.classList.contains("jp-open")){
   jp.cv=jpInitialCv(writing?{...job,fit_assessment:{...job.fit_assessment,cv_draft:null}}:job);jp.dirty=writing;jpRender();
   if(writing)toast("New draft ready. Check it, then press Save CV.");
  }
 });
 document.querySelectorAll("[data-jp-tab]").forEach(b=>b.onclick=()=>{jp.tab=b.dataset.jpTab;jpRender()});
 on("jp-status",async()=>{const status=$("jp-status").value;if(!await jpUpdateJob({status}))return;const linked=await db.from("applications").update({status}).eq("opportunity_id",jp.id);if(linked.error)toast(linked.error.message);else toast("Status saved")},"onchange");
 on("jp-edit",()=>{jp.editing=true;jpRender()});
 on("jp-cancel",()=>{jp.editing=false;jpRender()});
 on("jp-save-job",async()=>{
  const patch=Object.fromEntries(["title","company","location","url","job_description","notes"].map(k=>[k,$("jp-"+k).value.trim()||null]));
  if(!patch.title){toast("The job title is empty");return}
  patch.description=patch.job_description;
  if(await jpUpdateJob(patch)){jp.editing=false;toast("Job saved");jpRender()}
 });
 on("jp-headline",e=>{jp.cv.headline=e.target.value;jp.dirty=true;jpRefreshPreview()},"oninput");
 on("jp-summary",e=>{jp.cv.summary=e.target.value;jp.dirty=true;jpRefreshPreview()},"oninput");
 document.querySelectorAll("[data-jp-ev]").forEach(x=>x.onchange=()=>{jp.cv.ids=x.checked?[...jp.cv.ids,x.dataset.jpEv]:jp.cv.ids.filter(i=>i!==x.dataset.jpEv);jp.dirty=true;jpRender()});
 document.querySelectorAll("[data-jp-copy]").forEach(x=>x.oninput=()=>{jp.cv.copy[x.dataset.jpCopy]=x.value;jp.dirty=true;jpRefreshPreview()});
 document.querySelectorAll("[data-jp-move]").forEach(x=>x.onclick=()=>{const [xid,ci,bi,step]=x.dataset.jpMove.split(":");jpMove(xid,+ci,+bi,+step)});
 document.querySelectorAll("[data-jp-group]").forEach(x=>x.onchange=()=>{jp.cv.group[x.dataset.jpGroup]=x.value.trim();jp.dirty=true;jpRender()});
 document.querySelectorAll("[data-jp-rename]").forEach(x=>x.onchange=()=>{const [xid,ci]=x.dataset.jpRename.split(":");jpClusters(xid)[+ci].items.forEach(e=>jp.cv.group[e.id]=x.value.trim());jp.dirty=true;jpRender()});
 document.querySelectorAll("[data-jp-wording]").forEach(x=>x.onchange=()=>{const e=(state.cache.evidence||[]).find(v=>v.id===x.dataset.jpWording),text=jpWording(e,x.value);if(text==null)return;jp.cv.copy[e.id]=text;jp.dirty=true;jpRender()});
 const toggle=(list,v,add)=>add?[...list,v]:list.filter(i=>i!==v);
 document.querySelectorAll("[data-jp-format]").forEach(x=>x.onclick=()=>{jp.cv.format=x.dataset.jpFormat;if(jp.cv.format==="projects"&&!jp.cv.projects.length)jp.cv.projects=jpSuggestProjects(jpJob());jp.dirty=true;jpRender()});
 document.querySelectorAll("[data-jp-project]").forEach(x=>x.onchange=()=>{jp.cv.projects=toggle(jp.cv.projects,x.dataset.jpProject,x.checked);jp.dirty=true;jpRender()});
 document.querySelectorAll("[data-jp-project-copy]").forEach(x=>x.oninput=()=>{jp.cv.projectCopy[x.dataset.jpProjectCopy]=x.value;jp.dirty=true;jpRefreshPreview()});
 document.querySelectorAll("[data-jp-skill]").forEach(x=>x.onchange=()=>{jp.cv.skills=toggle(jp.cv.skills,x.dataset.jpSkill,x.checked);jp.dirty=true;jpRefreshPreview()});
 on("jp-prepared",()=>{jp.cv.usePrepared=$("jp-prepared").checked;jp.dirty=true;jpRefreshPreview()},"onchange");
 on("jp-save-cv",jpSaveCv);
 on("jp-save-me",async()=>{
  const cv={...cvDetails()};document.querySelectorAll("[data-jp-me]").forEach(x=>cv[x.dataset.jpMe]=x.value.trim());
  const {data,error}=await db.auth.updateUser({data:{cv}});if(error){toast(error.message);return}
  state.user=data.user;toast("Contact details saved");jpRefreshPreview();
 });
 on("jp-download",async()=>{
  const url=URL.createObjectURL(new Blob([jpPdf().bytes],{type:"application/pdf"}));
  const link=document.createElement("a");link.href=url;
  link.download=[jpContact().name,"CV",jpJob().company].filter(Boolean).join(" ").replace(/[^\p{L}\p{N} ._-]/gu,"")+".pdf";
  document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  await jpSaveCv();
 });
}

/* "Application studio" in the menu: pick a job, then build on its full-screen page. */
async function studioHome(){
 const d=await allTables(["opportunities"]);
 const list=d.opportunities.filter(x=>normalizeOpportunityStatus(x.status)==="to_apply").sort((a,b)=>(deepOf(b)?1:0)-(deepOf(a)?1:0));
 $("page-content").innerHTML=heading("cv")+'<div class="card"><h2>Pick a job to build its CV</h2><div class="list">'+(list.map(j=>'<div class="list-row"><div><h3>'+esc(j.title)+"</h3><p>"+esc(j.company||"")+"</p></div>"+(deepOf(j)?.verdict?verdictTag(deepOf(j).verdict):"")+'<button class="button small" data-build="'+j.id+'">Build CV</button></div>').join("")||empty("No jobs to apply to","Mark a job as To apply first."))+"</div></div>";
 document.querySelectorAll("[data-build]").forEach(b=>b.onclick=()=>openJobPage(b.dataset.build,"cv"));
}
