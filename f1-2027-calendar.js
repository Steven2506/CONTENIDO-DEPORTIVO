(()=>{"use strict";
const DATA_URL="data/f1/2027/calendar.json";
const grid=document.getElementById("f27-calendar-grid");
if(!grid)return;
const search=document.getElementById("f27-calendar-search");
const filter=document.getElementById("f27-calendar-filter");
const status=document.getElementById("f27-calendar-status");
let events=[],sessionTimesSourceUrl="";
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dateParts=iso=>{const d=new Date(iso+"T12:00:00Z");return {day:new Intl.DateTimeFormat("es-ES",{day:"2-digit",timeZone:"UTC"}).format(d),month:new Intl.DateTimeFormat("es-ES",{month:"long",timeZone:"UTC"}).format(d).toUpperCase()}};
const weekend=e=>{const a=dateParts(e.weekend.start),b=dateParts(e.weekend.end);return a.month===b.month?{label:a.day+" — "+b.day,month:a.month}:{label:a.day+" "+a.month+" — "+b.day,month:b.month}};
const addDays=(iso,days)=>{const d=new Date(iso+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)};
const madridTime=(date,time,zone)=>{
 if(!time||!zone)return null;
 const [year,month,day]=date.split("-").map(Number),[hour,minute]=time.split(":").map(Number);
 const utcGuess=Date.UTC(year,month-1,day,hour,minute);
 const parts=new Intl.DateTimeFormat("en-GB",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(utcGuess));
 const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
 const represented=Date.UTC(Number(values.year),Number(values.month)-1,Number(values.day),Number(values.hour),Number(values.minute));
 const instant=new Date(utcGuess-(represented-utcGuess));
 return new Intl.DateTimeFormat("es-ES",{timeZone:"Europe/Madrid",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(instant);
};
const sessionRows=e=>{
 const times=e.sessionTimes||{},rows=[];
 if(times.sprint)rows.push({label:"Sprint",day:"SÁBADO",time:times.sprint,date:addDays(e.weekend.end,-1)});
 if(times.qualifying)rows.push({label:"Clasificación",day:"SÁBADO",time:times.qualifying,date:addDays(e.weekend.end,-1)});
 if(times.race)rows.push({label:"Carrera",day:"DOMINGO",time:times.race,date:e.weekend.end});
 return rows;
};
const timeMarkup=e=>{
 const rows=sessionRows(e);
 if(!rows.length)return '<p class="f27-session-pending">Horarios pendientes de verificación.</p>';
 return '<div class="f27-session-times" aria-label="Horarios oficiales de las sesiones"><div class="f27-session-heading"><span>SESIÓN</span><span>HORA LOCAL</span><span>ESPAÑA</span></div>'+rows.map(r=>'<div class="f27-session-row"><span><strong>'+r.label+'</strong><small>HORA OFICIAL</small></span><strong>'+r.time+'</strong><strong>'+madridTime(r.date,r.time,e.timezone)+'</strong></div>').join("")+'<p class="f27-session-note">Horarios oficiales · hora del circuito y hora peninsular española. '+(sessionTimesSourceUrl?'<a href="'+esc(sessionTimesSourceUrl)+'" target="_blank" rel="noopener noreferrer">Fuente oficial</a>':'')+'</p></div>';
};
const googleCalendarUrl=e=>{
 const addOneDay=iso=>addDays(iso,1).replace(/-/g,"");
 const start=e.weekend.start.replace(/-/g,""),end=addOneDay(e.weekend.end);
 const details=["Fin de semana del "+e.name+" en WOLFGAMES.","Horarios oficiales (hora local / hora peninsular española):",...sessionRows(e).map(r=>r.label+": "+r.time+" / "+madridTime(r.date,r.time,e.timezone)),"Fuente: Formula1.com · horarios oficiales 2027."].join("\n");
 return "https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(e.name+" · F1 2027")+"&dates="+start+"/"+end+"&location="+encodeURIComponent(e.circuit+", "+e.location+", "+e.country)+"&details="+encodeURIComponent(details);
};
function render(){
 const q=(search?.value||"").trim().toLocaleLowerCase("es"),mode=filter?.value||"all";
 const visible=events.filter(e=>(mode==="all"||(mode==="sprint"&&e.sprint)||(mode==="standard"&&!e.sprint))&&[e.name,e.country,e.location,e.circuit].join(" ").toLocaleLowerCase("es").includes(q));
 if(status)status.textContent=visible.length+" de "+events.length+" Grandes Premios";
 grid.innerHTML=visible.length?visible.map(e=>{const d=weekend(e);return '<article class="f27-round-card"><div class="f27-round-top"><span class="f27-round-number">ROUND '+String(e.round).padStart(2,"0")+'</span>'+(e.sprint?'<span class="f27-round-sprint">SPRINT</span>':"")+'</div><h3>'+esc(e.name)+'</h3><p class="f27-round-location">'+esc(e.location)+', '+esc(e.country)+'</p><p class="f27-round-circuit">'+esc(e.circuit)+'</p><div class="f27-round-date"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg><strong>'+esc(d.label)+'</strong><span class="f27-round-month">'+esc(d.month)+'</span></div>'+timeMarkup(e)+'<a class="f27-circuit-link" href="F1-2027-circuit.html?id='+encodeURIComponent(e.id)+'">Ver ficha técnica del circuito ↗</a><a class="f27-google-calendar" href="'+esc(googleCalendarUrl(e))+'" target="_blank" rel="noopener noreferrer" aria-label="Añadir '+esc(e.name)+' a Google Calendar">＋ Añadir a Google Calendar</a></article>'}).join(""):'<p class="f27-empty">No hay Grandes Premios que coincidan con la búsqueda.</p>';
}
async function init(){
 try{
  const response=await fetch(DATA_URL,{cache:"no-store"});if(!response.ok)throw new Error("HTTP "+response.status);
  const data=await response.json();
  if(data.season!==2027||!Array.isArray(data.events)||data.events.length!==24)throw new Error("El calendario no supera la validación básica.");
  events=data.events;sessionTimesSourceUrl=data.sessionTimesSource||"";
  if(events.some(e=>!e.timezone||!e.sessionTimes?.qualifying||!e.sessionTimes?.race||(e.sprint&&!e.sessionTimes.sprint)))throw new Error("Faltan horarios oficiales en uno o más Grandes Premios.");
  const total=document.getElementById("f27-total-races"),sprints=document.getElementById("f27-total-sprints");
  if(total)total.textContent=events.length;if(sprints)sprints.textContent=events.filter(e=>e.sprint).length;
  render();
 }catch(error){if(status)status.textContent="No se pudo cargar el calendario.";grid.innerHTML='<p class="f27-empty">No ha sido posible cargar los datos de la temporada 2027. Inténtalo de nuevo más tarde.</p>';console.error("F1 2027 calendar:",error)}
}
search?.addEventListener("input",render);filter?.addEventListener("change",render);init();
})();