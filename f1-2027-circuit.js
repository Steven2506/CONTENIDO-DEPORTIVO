(()=>{"use strict";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const value=(v,unit="")=>v===null||v===undefined||v===""?"Por verificar":esc(v)+unit;
const fmt=(v,d=3)=>v===null||v===undefined?"Por verificar":Number(v).toFixed(d).replace(".",",");
const id=new URLSearchParams(location.search).get("id");
const metric=(label,val)=>'<article class="f27-dna-metric"><span>'+label+'</span><strong>'+value(val)+'</strong></article>';
function renderSectors(c){
 const sectors=c.sectors||[];
 $("f27-circuit-sector-note").textContent="Longitudes y referencias publicadas en documentación FIA/F1. La temporada de referencia se indica en cada sector.";
 $("f27-circuit-sectors").innerHTML=sectors.length?'<div class="f27-sector-grid">'+sectors.map(s=>'<article class="f27-sector-card"><span>SECTOR '+s.number+'</span><strong>'+fmt(s.length_km)+' km</strong><small>'+esc(s.start_marker||"Inicio no especificado")+' → '+esc(s.end_marker||"fin no especificado")+'</small><small>Referencia '+s.reference_season+'</small></article>').join("")+'</div>':'<p class="f27-circuit-note">Las longitudes individuales todavía no están publicadas en las fuentes FIA consultadas para este trazado.</p>';
}
function renderDNA(c){
 const a=c.analysis||{},dirs=a.curve_directions||{},types=a.curve_types||{};
 $("f27-circuit-dna").innerHTML=[
  metric("Curvas totales",c.turns?.total),
  metric("A derechas",dirs.right),
  metric("A izquierdas",dirs.left),
  metric("Rápidas",types.fast),
  metric("Medias",types.medium),
  metric("Lentas",types.slow),
  metric("Puntos de adelantamiento",a.overtaking_points)
 ].join("");
 const locations=a.overtaking_locations||[];
 $("f27-circuit-overtaking").innerHTML=locations.map(x=>'<article class="f27-overtake-card"><strong>'+esc(x.turn)+'</strong><span>'+esc(x.reason)+'</span></article>').join("");
 $("f27-circuit-dna-note").textContent=(a.quality_note||"")+ " Referencia: "+(a.reference_season||"sin año")+" · "+(a.reference_session||"sesión no especificada")+". En telemetría: rápidas ≥200 km/h, medias 120–199 km/h y lentas <120 km/h. Los puntos de adelantamiento son una selección técnica de oportunidades principales, no una cifra oficial de la FIA.";
}
async function init(){
 try{
  const res=await fetch("data/f1/2027/circuits.json",{cache:"no-store"});
  if(!res.ok)throw Error("HTTP "+res.status);
  const data=await res.json(),c=data.items.find(x=>x.id===id);
  if(!c)throw Error("No existe la ficha solicitada");
  document.title=c.name+" · F1 2027 | WOLFGAMES";
  $("f27-circuit-round").textContent="ROUND "+String(c.round).padStart(2,"0")+" · TEMPORADA 2027";
  $("f27-circuit-name").textContent=c.name;
  $("f27-circuit-location").textContent=c.location+", "+c.country;
  $("f27-circuit-configuration").textContent=c.configuration||"Configuración pendiente de confirmar";
  $("f27-circuit-stats").innerHTML=[
   ["Longitud",value(fmt(c.length_km)," km")],
   ["Curvas",value(c.turns?.total)],
   ["Vueltas · ref. "+(c.race_statistics_reference_year||"histórica"),value(c.race_laps)],
   ["Distancia · ref. "+(c.race_statistics_reference_year||"histórica"),value(fmt(c.race_distance_km)," km")],
   ["Primer GP",value(c.history?.first_f1_race_year)]
  ].map(([k,v])=>'<article><span>'+k+'</span><strong>'+v+'</strong></article>').join("");
  $("f27-circuit-highlights").innerHTML=(c.technical_profile?.highlights||[]).map(x=>"<li>"+esc(x)+"</li>").join("")||"<li>Información técnica pendiente.</li>";
  if(c.images?.track_map){
   $("f27-circuit-map").src=c.images.track_map;
   $("f27-circuit-map").alt=c.images.alt||"Mapa del circuito";
   $("f27-circuit-map-caption").textContent="Plano oficial del trazado · Formula 1";
   $("f27-circuit-map-wrap").hidden=false;
  }
  renderDNA(c);renderSectors(c);
  const rec=c.lap_records?.official_race;
  $("f27-circuit-history").innerHTML='<article><span>Récord oficial de vuelta en carrera</span><strong>'+(rec?esc(rec.time):"Sin récord F1 previo")+'</strong><p>'+(rec?esc(rec.driver)+" · "+esc(rec.year):"El circuito aún no ha acogido un Gran Premio de Fórmula 1.")+'</p></article><article><span>Estadísticas de carrera de referencia</span><strong>'+value(c.race_statistics_reference_year)+'</strong><p>'+(c.race_statistics_basis?esc(c.race_statistics_basis):"Referencia histórica; no equivale a datos confirmados de 2027.")+'</p></article>';
  const notes=c.notes||[];
  if(notes.length){const note=document.createElement("p");note.className="f27-circuit-note";note.textContent=notes.join(" ");$("f27-circuit-history").after(note);}
 }catch(err){
  $("f27-circuit-name").textContent="Ficha no disponible";
  $("f27-circuit-location").textContent="No se ha podido cargar la información del circuito solicitado.";
  console.error("F1 2027 circuit profile:",err);
 }
}
init();
})();
