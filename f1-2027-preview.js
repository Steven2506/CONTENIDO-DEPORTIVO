(()=>{'use strict';
const $=s=>document.querySelector(s);
const flagMap={'Italian':'🇮🇹','British':'🇬🇧','Monegasque':'🇲🇨','Dutch':'🇳🇱','French':'🇫🇷','Australian':'🇦🇺','Spanish':'🇪🇸','Canadian':'🇨🇦','Thai-British':'🇹🇭 🇬🇧','Argentine':'🇦🇷','Brazilian':'🇧🇷','German':'🇩🇪','New Zealander':'🇳🇿','Mexican':'🇲🇽','Finnish':'🇫🇮'};
const accents={mercedes:'#55d6c2',ferrari:'#f04452','red-bull':'#6c9cff',mclaren:'#ff9d42','aston-martin':'#55c4a0',williams:'#5d9dff',alpine:'#f18bc4',audi:'#e5d7b5',haas:'#e9e9e9','racing-bulls':'#7b9cff',cadillac:'#d7b66c'};
const ageAt=(dob,when=new Date())=>{if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(dob||''))return null;const d=new Date(dob+'T00:00:00Z');if(Number.isNaN(d.getTime()))return null;let age=when.getUTCFullYear()-d.getUTCFullYear();const before=when.getUTCMonth()<d.getUTCMonth()||(when.getUTCMonth()===d.getUTCMonth()&&when.getUTCDate()<d.getUTCDate());return age-(before?1:0)};
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const teamMarks={mercedes:'M',ferrari:'SF', 'red-bull':'RB',mclaren:'MCL', 'aston-martin':'AM',williams:'W',alpine:'A',audi:'AUDI',haas:'H', 'racing-bulls':'RB',cadillac:'C'};
const safeImage=value=>typeof value==='string'&&(/^(https:\/\/|data:image\/)/i.test(value)||/^[a-z0-9_./-]+\\.(png|jpe?g|webp|avif)$/i.test(value))?value:null;
let drivers=[],teams=[];
function render(){
 const q=$('#driver-search').value.trim().toLocaleLowerCase('es'),teamFilter=$('#team-filter').value;
 const filtered=drivers.filter(d=>{const team=teams.find(t=>t.id===d.teamId);const hay=[d.fullName,d.nationality,d.number,team?.shortName,team?.name].join(' ').toLocaleLowerCase('es');return(teamFilter==='all'||d.teamId===teamFilter)&&(!q||hay.includes(q))});
 const html=teams.filter(t=>teamFilter==='all'||t.id===teamFilter).map(team=>{
  const list=filtered.filter(d=>d.teamId===team.id);if(!list.length)return '';
  const accent=accents[team.id]||'#aab1bf',logo=safeImage(team.logo);
  return '<article class="f27-team" style="--team-accent:'+accent+'"><header class="f27-team-head"><div class="f27-team-name">'+(logo?'<img class="f27-team-logo" src="'+escapeHtml(logo)+'" alt="" loading="lazy">':'<span class="f27-team-mark" aria-hidden="true">'+escapeHtml(teamMarks[team.id]||team.shortName?.slice(0,3)||'F1')+'</span>')+'<div><h3>'+escapeHtml(team.shortName||team.name)+'</h3><small>'+escapeHtml(team.name)+'</small></div></div><span class="f27-team-count">'+list.length+' <i>/ 2</i> PILOTOS</span></header><div class="f27-drivers">'+list.map(d=>{
   const parts=d.fullName.split(' '),surname=parts.pop(),first=parts.join(' '),age=ageAt(d.dateOfBirth),portrait=safeImage(d.portrait),flag=flagMap[d.nationality]||'🏁',initials=(first.split(' ').map(x=>x[0]).join('')+surname[0]).slice(0,3);
   return '<article class="f27-driver"><div class="f27-driver-visual">'+(portrait?'<img class="f27-driver-photo" src="'+escapeHtml(portrait)+'" alt="Retrato de '+escapeHtml(d.fullName)+'" loading="lazy">':'<div class="f27-photo-pending" aria-label="Fotografía oficial pendiente"><span>'+escapeHtml(initials)+'</span><small>PHOTO PENDING</small></div>')+'<div class="f27-driver-top"><strong class="f27-number">'+(d.number===null?'—':escapeHtml(d.number))+'</strong><span class="f27-flag" title="'+escapeHtml(d.nationality)+'">'+flag+'</span></div></div><div class="f27-driver-bottom"><h4 class="f27-driver-name"><span>'+escapeHtml(first)+'</span>'+escapeHtml(surname)+'</h4><div class="f27-driver-meta">'+(age===null?'':'<span>'+age+' AÑOS</span>')+'<span>'+escapeHtml(d.nationality)+'</span>'+(d.career?.worldTitles?'<span>'+d.career.worldTitles+'× CAMPEÓN</span>':'')+'</div><div class="f27-driver-open"><span>F1 · TEMPORADA 2027</span><span class="f27-driver-status">CONFIRMADO</span></div></div></article>';
  }).join('')+'</div></article>';
 }).join('');
 $('#team-grid').innerHTML=html||'<div class="f27-empty">No se han encontrado pilotos con esos criterios.</div>';
 $('#grid-status').textContent='Mostrando '+filtered.length+' de '+drivers.length+' pilotos · '+new Set(filtered.map(d=>d.teamId)).size+' equipos visibles';
}
async function init(){try{const [dr,tr]=await Promise.all([fetch('data/f1/2027/drivers.json'),fetch('data/f1/2027/teams.json')]);if(!dr.ok||!tr.ok)throw new Error('No se pudieron cargar los datos de la parrilla.');const [dj,tj]=await Promise.all([dr.json(),tr.json()]);drivers=dj.items||[];teams=tj.items||[];$('#team-filter').insertAdjacentHTML('beforeend',teams.map(t=>'<option value="'+escapeHtml(t.id)+'">'+escapeHtml(t.shortName||t.name)+'</option>').join(''));$('#driver-search').addEventListener('input',render);$('#team-filter').addEventListener('change',render);render()}catch(e){$('#grid-status').textContent='No se ha podido cargar la parrilla. Inténtalo de nuevo más tarde.';$('#team-grid').innerHTML='<div class="f27-empty">'+escapeHtml(e.message)+'</div>'}}
document.addEventListener('DOMContentLoaded',init);
})();