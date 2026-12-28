/* WOLFGAMES HQ · Live Event Center v2
   Reuses football providers and the verified F1 2027 calendar.
   Date-only motorsport weekends remain date-only; no session times are inferred. */
(()=>{
 "use strict";
 let f1Events=[],motoEvents=[],f1CalendarLabel="F1 2027 · cargando calendario",motoCalendarLabel="MotoGP 2027 · cargando calendario",activeFilter="all";
 const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const dayKey=ms=>new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:"Europe/Madrid"}).format(new Date(ms));
 const dateLabel=e=>e.dateOnly?(()=>{const f=new Intl.DateTimeFormat("es-ES",{day:"numeric",month:"short",timeZone:"UTC"});return "Fin de semana · "+f.format(new Date(e.time))+" – "+f.format(new Date(e.dateEnd+"T12:00:00Z"));})():new Intl.DateTimeFormat("es-ES",{weekday:"long",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"Europe/Madrid"}).format(new Date(e.time));
 async function loadF1(){
  try{const response=await fetch("data/f1/2027/calendar.json",{cache:"no-store"});if(!response.ok)throw new Error("HTTP "+response.status);const data=await response.json();
   if(data.season!==2027||!Array.isArray(data.events)||data.events.length!==24||data.events.some(e=>!e.id||!e.weekend?.start||!e.weekend?.end))throw new Error("Calendario no válido");
   f1Events=data.events.map(e=>({id:"f1-2027-"+e.id,title:e.name,time:new Date(e.weekend.start+"T12:00:00Z").getTime(),dateOnly:true,dateEnd:e.weekend.end,url:"F1-2027-calendar.html",icon:"🏎️",competition:"Fórmula 1 2027",summary:e.location+", "+e.country+" · Round "+e.round,state:"scheduled"}));
   f1CalendarLabel="F1 2027 · 24 GP · verificado "+(data.verifiedAt||"fecha no indicada");
  }catch(error){f1CalendarLabel="Calendario F1 2027 no disponible";console.warn("WOLFGAMES HQ calendar:",error);}
 }
 async function loadMoto(){
  try{const response=await fetch("data/motogp/2027/calendar.json",{cache:"no-store"});if(!response.ok)throw new Error("HTTP "+response.status);const data=await response.json();if(data.season!==2027||!Array.isArray(data.events)||data.events.length!==22||data.events.some(e=>!e.id||!e.weekend?.start||!e.weekend?.end))throw new Error("Calendario no válido");motoEvents=data.events.map(e=>({id:"motogp-2027-"+e.id,title:e.name,time:new Date(e.weekend.start+"T12:00:00Z").getTime(),dateOnly:true,dateEnd:e.weekend.end,url:"MotoGP.html",icon:"🏍️",competition:"MotoGP 2027",summary:e.location+" · "+e.circuit+" · Round "+e.round,state:"scheduled"}));motoCalendarLabel="MotoGP 2027 · 22 GP · verificado "+(data.verifiedAt||"fecha no indicada");}catch(error){motoCalendarLabel="Calendario MotoGP 2027 no disponible";console.warn("WOLFGAMES MotoGP calendar:",error);}
 }
 function collectEvents(){
  window.registerHomeSportsProviders?.();
  const football=(window.SportsWidget?.events(Date.now())||[]).filter(e=>["laliga","champions"].includes(e.competition)).map(e=>({id:e.id,title:e.title,time:e.startAt,url:e.href,icon:e.icon,competition:e.competitionLabel,summary:e.summary,teams:(e.participants||[]).join("|"),state:e.status||"scheduled"}));
  return [...football,...f1Events,...motoEvents].filter(e=>Number.isFinite(Number(e.time))&&e.state!=="finished"&&e.state!=="pending"&&e.time>=Date.now()-3*60*60*1000);
 }
 function render(){
  const box=document.getElementById("event-hub");if(!box)return;
  const now=Date.now(),today=dayKey(now),events=collectEvents(),live=events.filter(e=>e.state==="live"),todayEvents=events.filter(e=>dayKey(e.time)===today),upcoming=events.filter(e=>e.time>now&&e.state!=="live").sort((a,b)=>a.time-b.time);
  const filtered=activeFilter==="live"?live:activeFilter==="today"?todayEvents:activeFilter==="upcoming"?upcoming:events;
  const sorted=[...filtered].sort((a,b)=>(b.state==="live")-(a.state==="live")||(dayKey(a.time)===today?-1:0)-(dayKey(b.time)===today?-1:0)||a.time-b.time).slice(0,8);
  const summary=document.getElementById("home-priority-summary");
  if(summary)summary.innerHTML='<span class="'+(live.length?"active":"")+'">🔴 '+live.length+' EN DIRECTO</span><span>📅 '+todayEvents.length+' HOY</span><span>⏭ '+upcoming.length+' PRÓXIMOS</span>';
  const source=document.getElementById("home-event-source-status");if(source)source.textContent=f1CalendarLabel+" · "+motoCalendarLabel;
  document.querySelectorAll("[data-event-filter]").forEach(button=>{const key=button.dataset.eventFilter,count=key==="all"?events.length:key==="live"?live.length:key==="today"?todayEvents.length:upcoming.length,node=button.querySelector("[data-filter-count]");if(node)node.textContent=count;const active=key===activeFilter;button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active));});
  const title=document.getElementById("event-hub-title");if(title)title.textContent=activeFilter==="live"?"LIVE NOW":activeFilter==="today"?"TODAY'S LINE-UP":activeFilter==="upcoming"?"UP NEXT":"THE NEXT MOVE";
  box.innerHTML=sorted.map(e=>{const label=e.state==="live"?"EN DIRECTO":dayKey(e.time)===today?"HOY":e.dateOnly?"FECHA CONFIRMADA":"PRÓXIMO";return '<a class="timeline-event '+(e.state==="live"?"is-live ":"")+(e.dateOnly?"is-date-only":"")+'" href="'+esc(e.url)+'"><span class="timeline-sport-icon">'+esc(e.icon||"🏟️")+'</span><span class="timeline-event-copy"><strong>'+esc(e.title)+'</strong><small>'+esc(e.summary||e.competition)+' · '+esc(dateLabel(e))+'</small></span><span class="event-state '+(e.state==="live"?"live":"")+'">'+label+'</span></a>';}).join("")||'<div class="home-empty"><strong>'+(activeFilter==="live"?"No hay eventos en directo":activeFilter==="today"?"No hay eventos programados para hoy":activeFilter==="upcoming"?"No hay próximas fechas cargadas":"Agenda en preparación")+'</strong><span>Solo mostramos fechas y horarios confirmados. Los horarios de sesión aún no publicados no se inventan.</span></div>';
  requestAnimationFrame(()=>window.applyTeamPreference?.());
 }
 window.renderEventHub=render;
 document.addEventListener("DOMContentLoaded",async()=>{await Promise.all([loadF1(),loadMoto()]);render();document.querySelectorAll("[data-event-filter]").forEach(button=>button.addEventListener("click",()=>{activeFilter=button.dataset.eventFilter||"all";render();}));document.addEventListener("visibilitychange",()=>{if(!document.hidden)render();});});
 window.addEventListener("pageshow",render);
})();
