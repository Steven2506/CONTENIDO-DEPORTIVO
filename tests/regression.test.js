"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const test=require("node:test");

function loadFootball(){
  const context={}; context.globalThis=context; vm.createContext(context);
  vm.runInContext(fs.readFileSync("laliga-calendar.js","utf8"),context);
  vm.runInContext(fs.readFileSync("sports-data.js","utf8")+"\nglobalThis.__data=footballData;",context);
  vm.runInContext(fs.readFileSync("laliga-current.js","utf8"),context);
  return context.__data;
}
function loadFixtures(){
  const context={}; context.globalThis=context; vm.createContext(context);
  vm.runInContext(fs.readFileSync("champions-data.js","utf8"),context);
  vm.runInContext(fs.readFileSync("champions-fixtures.js","utf8")+"\nglobalThis.__fixtures=officialChampionsFixtures;",context);
  return context.__fixtures;
}
test("los partidos finalizados nunca aparecen como directos",()=>{
  const data=loadFootball();
  const finished=data.laligaRounds[7].find(match=>match.home==="Sevilla FC"&&match.away==="FC Barcelona");
  assert(finished,"No se encontró Sevilla FC–FC Barcelona");
  assert.equal(finished.state,"finished");
  assert.equal(finished.homeScore,1);
  assert.equal(finished.awayScore,3);
  assert.equal(matchStateForTest(finished),"finished");
});
function loadHomeFootballState(now){
  const source=fs.readFileSync("home.js","utf8");
  const state=source.match(/function homeFootballState\(match\)\{[\s\S]*?\n\}/)?.[0];
  assert(state,"No se encontró la función real de estado de la portada");
  const FixedDate=class extends Date{static now(){return now;}};
  const context={Date:FixedDate};
  vm.createContext(context);
  vm.runInContext(state+"\nglobalThis.__state=homeFootballState;",context);
  return context.__state;
}
function matchStateForTest(match){
  const hasScore=Number.isInteger(match.homeScore)&&Number.isInteger(match.awayScore);
  const explicitStatus=String(match.status||"").trim().toLowerCase();
  const explicitFinished=match.state==="finished"||["finalizado","final","ft","complete","completed"].includes(explicitStatus);
  if(explicitFinished)return "finished";
  if(match.state==="live"){
    const sinceKickoff=match.iso?Date.now()-new Date(match.iso).getTime():0;
    if(sinceKickoff>180*60*1000&&hasScore)return "finished";
    return "live";
  }
  if(match.iso&&Date.now()-new Date(match.iso).getTime()>=180*60*1000)return hasScore?"finished":"pending";
  return match.state||"scheduled";
}
test("ningún partido finalizado carece de marcador",()=>{
  const data=loadFootball();
  for(const [round,matches] of Object.entries(data.laligaRounds)){
    for(const match of matches){
      if(match.state==="finished"||match.status==="Finalizado"){
        assert(Number.isInteger(match.homeScore)&&Number.isInteger(match.awayScore),`Jornada ${round}: ${match.home}–${match.away}`);
      }
    }
  }
  for(const match of loadFixtures()){
    if(match.state==="finished") assert(Number.isInteger(match.homeScore)&&Number.isInteger(match.awayScore),`Champions: ${match.home}–${match.away}`);
  }
});
test("los minutos y añadidos tienen rangos plausibles",()=>{
  for(const match of Object.values(loadFootball().laligaRounds).flat()){
    if(match.minute==null) continue;
    if(typeof match.minute==="number") assert(match.minute>=0&&match.minute<=130,`${match.home}: minuto ${match.minute}`);
    else {
      const parsed=String(match.minute).match(/^(45|90|105|120)\+(\d{1,2})$/);
      assert(parsed,`${match.home}: formato de minuto ${match.minute}`);
      assert(Number(parsed[2])<=20,`${match.home}: añadido imposible ${match.minute}`);
    }
  }
});
test("la portada y fútbol descartan estados directos obsoletos con el mismo criterio",()=>{
  const now=Date.parse("2026-12-13T20:00:00Z"),state=loadHomeFootballState(now);
  const recent={state:"live",iso:new Date(now-179*60*1000).toISOString(),homeScore:1,awayScore:0};
  const staleWithScore={state:"live",iso:new Date(now-181*60*1000).toISOString(),homeScore:1,awayScore:0};
  const staleWithoutScore={state:"live",iso:new Date(now-181*60*1000).toISOString()};
  const stalePeriod={state:"live",iso:new Date(now-100*60*1000).toISOString(),period:"SecondHalf",periodStart:new Date(now-76*60*1000).toISOString(),homeScore:1,awayScore:0};
  assert.equal(state(recent),"live");
  assert.equal(state(staleWithScore),"finished");
  assert.equal(state(staleWithoutScore),"pending");
  assert.equal(state(stalePeriod),"finished");
  assert.equal(state({state:"live"}),"live");
  assert.equal(state({state:"finished"}),"finished");
  for(const match of Object.values(loadFootball().laligaRounds).flat()){
    if(match.state==="live"&&match.iso&&now-new Date(match.iso).getTime()>=180*60*1000){
      assert.notEqual(state(match),"live",match.home+"–"+match.away+" conserva un estado directo obsoleto");
    }
  }
});
test("la pestaña En directo y la portada recorren todas las jornadas",()=>{
  for(const path of ["football.js","home.js"]){
    const source=fs.readFileSync(path,"utf8");
    assert.match(source,/Object\.values\(footballData\.laligaRounds\|\|\{\}\)\.flat\(\)/,`${path} no usa la lista global`);
  }
});
test("F1 y MotoGP avanzan a la siguiente sesión",()=>{
  const f1=fs.readFileSync("f1calendar.js","utf8");
  const moto=fs.readFileSync("motogpcalendar.js","utf8");
  const core=fs.readFileSync("motorsport-core.js","utf8");
  assert.match(f1,/sessions\.find\(session=>f1SessionEnd\(session\)>now\)/);
  assert.match(moto,/return motorsportNextSession\("motogp",race,now\)/);
  assert.match(core,/function motorsportNextSession\(competition, race, now=Date\.now\(\)\)/);
});

test("MotoGP reutiliza una ficha por query y mantiene sus datos aislados",()=>{
  const html=fs.readFileSync("motogp-gp.html","utf8"),calendar=fs.readFileSync("motogpcalendar.js","utf8"),detail=fs.readFileSync("motogp-gp.js","utf8");
  assert.match(calendar,/motogp-gp\.html\?id=\$\{encodeURIComponent\(r\.id\)\}/);
  assert.match(html,/motogpcalendar\.js/);assert.match(html,/motorsport-core\.js/);
  assert.match(detail,/new URLSearchParams\(location\.search\)\.get\("id"\)/);
  assert.doesNotMatch(detail,/F1_CALENDAR|F1_GP_META|f1calendar/);
  for(const id of ["gp-sessions","gp-results","gp-race-data","gp-conditions","gp-championship"])assert.match(html,new RegExp(`id="${id}"`));
});

test("el contrato del widget normaliza proveedores y permite selección por competición",()=>{
  const widget=fs.readFileSync("sports-widget.js","utf8"),home=fs.readFileSync("home.js","utf8"),preferences=fs.readFileSync("preferences.js","utf8"),index=fs.readFileSync("index.html","utf8");
  for(const id of ["laliga","champions","f1","motogp"])assert.match(home,new RegExp(`id:"${id}"`));
  assert.match(widget,/function register\(provider\)/);assert.match(widget,/function setSelected\(ids\)/);assert.match(widget,/competitionLabel:provider\.label/);
  assert.match(preferences,/Mis competiciones/);assert.match(preferences,/SportsWidget\.setSelected/);assert.match(index,/sports-widget\.js/);
});

test("el núcleo comparte estados de sesión sin cruzar calendarios deportivos",()=>{
  const context={Date};context.globalThis=context;context.window=context;vm.createContext(context);vm.runInContext(fs.readFileSync("motorsport-core.js","utf8"),context);
  const start="2026-10-01T10:00:00Z",f1=["Libres 1",start],moto={name:"Practice",start,duration:60};
  assert.equal(context.motorsportSessionState("f1",f1,Date.parse(start)+10*60000),"pending");
  assert.equal(context.motorsportSessionState("motogp",moto,Date.parse(start)+10*60000),"live");
  assert.equal(context.motorsportSessionState("motogp",moto,Date.parse(start)-1000),"upcoming");
});

test("MotoGP carga el calendario y añade identidad de ficha a todas las rondas",()=>{
  const context={Date,Intl};context.window=context;context.globalThis=context;vm.createContext(context);vm.runInContext(fs.readFileSync("motorsport-core.js","utf8"),context);vm.runInContext(fs.readFileSync("motogpcalendar.js","utf8"),context);
  assert.equal(context.MotoGPSchedule.calendar.length,22);
  assert.equal(context.MotoGPSchedule.calendar.find(race=>race.id==="japan")?.name,"GP Japón 🇯🇵");
  assert(context.MotoGPSchedule.calendar.every(race=>race.country&&race.accent&&race.id));
  const japan=context.MotoGPSchedule.calendar.find(race=>race.id==="japan"),australia=context.MotoGPSchedule.calendar.find(race=>race.id==="australia");
  assert.equal(japan.sessions.filter(session=>session.name.startsWith("Clasificación")).length,2);
  assert.equal(australia.date,"2026-10-23T09:00:00+11:00");
  assert.match(context.motoCalendarUrl(australia),/dates=20261023\/20261026/);
});

test("la ficha MotoGP pinta el GP solicitado y declara pendientes los datos no disponibles",()=>{
  const elements=new Map(),element=id=>{if(!elements.has(id))elements.set(id,{style:{setProperty(){}},textContent:"",innerHTML:""});return elements.get(id);};
  const context={Date,Intl,URLSearchParams,location:{search:"?id=japan"},document:{title:"",body:{style:{setProperty(){}}},documentElement:{style:{setProperty(){}}},getElementById:element,querySelector:()=>element("gp-countdown-kicker")},setInterval(){}};
  context.window=context;context.globalThis=context;vm.createContext(context);
  for(const file of ["motorsport-core.js","motogpcalendar.js","motogp-gp.js"])vm.runInContext(fs.readFileSync(file,"utf8"),context);
  assert.equal(element("gp-title").textContent,"GP Japón 🇯🇵");
  assert.match(element("gp-sessions").innerHTML,/Clasificación Q1/);
  assert.match(element("gp-results").innerHTML,/Datos de esta sesión pendientes/);
  assert.match(element("gp-conditions").innerHTML,/Condiciones pendientes/);
});

test("los proveedores del widget respetan la selección guardada y el esquema compartido",()=>{
  const values=new Map(),context={localStorage:{getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)}};context.window=context;context.globalThis=context;vm.createContext(context);vm.runInContext(fs.readFileSync("sports-widget.js","utf8"),context);
  context.SportsWidget.register({id:"f1",label:"F1",icon:"🏎️",getEvents:()=>[{title:"GP de prueba",startAt:1000,status:"scheduled",href:"gp.html?id=prueba"}]});
  context.SportsWidget.register({id:"motogp",label:"MotoGP",icon:"🏍️",getEvents:()=>[{title:"GP moto",startAt:2000}]});
  assert.equal(context.SportsWidget.events(0).length,2);
  assert.deepEqual(Array.from(context.SportsWidget.setSelected(["motogp","inexistente"])),["motogp"]);
  const selected=context.SportsWidget.events(0);assert.equal(selected.length,1);assert.equal(selected[0].competition,"motogp");assert.equal(selected[0].status,"scheduled");
});

test("las fichas completas siguen disponibles en ambas competiciones",()=>{const league=fs.readFileSync("football.js","utf8"),champions=fs.readFileSync("champions.js","utf8");assert.match(league,/lineup-subs/);assert.match(league,/Tarjeta amarilla/);assert.match(champions,/openChampionsDetails/);assert.match(champions,/champions-detail-trigger/);});

test("Champions cambia automáticamente al cuadro eliminatorio completo",()=>{const source=fs.readFileSync("champions.js","utf8"),centre=fs.readFileSync("champions-centre.js","utf8"),css=fs.readFileSync("diseno.css","utf8");assert.match(source,/knockoutTieCard/);assert.match(source,/decidedBy/);assert.match(source,/championsData\.phase==="knockout"/);assert.match(centre,/data-champions-view="knockout"/);assert.match(css,/\.knockout-legs/);assert.match(css,/grid-template-columns:1fr;overflow:visible/);});

test("la personalización reconoce equipos de Liga y Champions",()=>{const source=fs.readFileSync("preferences.js","utf8"),home=fs.readFileSync("home.js","utf8");assert.match(source,/TEAM_ALIASES/);assert.match(source,/championsTeams/);assert.match(source,/competition:"champions"/);assert.match(source,/window\.isFavouriteTeam/);assert.match(source,/únicamente en este dispositivo/);assert.match(home,/isFavouriteTeam/);});

test("todos los deportes respetan la zona horaria elegida",()=>{for(const path of ["home.js","football.js","champions.js","f1calendar.js","motogpcalendar.js"]){const source=fs.readFileSync(path,"utf8");assert.match(source,/WolfTimezone\?\.get\(\)|WolfTimezone\.get\(\)/,path+" no usa la zona elegida");}const site=fs.readFileSync("site.js","utf8");assert.match(site,/America\/Santiago/);assert.match(site,/America\/Santo_Domingo/);assert.match(site,/optgroup label/);assert.match(site,/Actual:/);});

test("la portada inteligente reúne y prioriza todos los eventos",()=>{const source=fs.readFileSync("home.js","utf8"),html=fs.readFileSync("index.html","utf8");assert.match(source,/officialChampionsFixtures/);assert.match(source,/eventPriority/);assert.match(source,/nextFavourite/);assert.match(source,/state==="live"\?500/);assert.match(source,/localDay/);assert.match(html,/home-priority-summary/);assert.match(html,/champions-fixtures\.js/);});

test("la PWA tiene manifiesto, iconos y pantalla sin conexión",()=>{
  const manifest=JSON.parse(fs.readFileSync("manifest.webmanifest","utf8"));
  assert.equal(manifest.start_url,"./?source=pwa");
  assert.equal(manifest.scope,"./");
  assert.equal(manifest.display,"standalone");
  for(const icon of manifest.icons){
    assert(fs.existsSync(icon.src),`falta ${icon.src}`);
    assert(fs.statSync(icon.src).size>1000,`${icon.src} está vacío`);
  }
  assert(fs.existsSync("offline.html"));
  assert.match(fs.readFileSync("index.html","utf8"),/rel="manifest" href="manifest\.webmanifest"/);
});

test("la caché nunca antepone datos deportivos a la red",()=>{
  const worker=fs.readFileSync("sw.js","utf8");
  assert.match(worker,/LIVE_DATA_FILES/);
  for(const file of ["sports-data.js","laliga-current.js","champions-data.js","f1calendar.js","motogpcalendar.js","home.js"]){
    assert.match(worker,new RegExp(file.replace(".","\\.")),file);
  }
  assert.match(worker,/fetch\(request,\{cache:"no-store"\}\)/);
  assert.match(worker,/request\.mode==="navigate"/);
  assert.match(worker,/offline\.html/);
});

test("el panel de estado distingue fallos de ejecución y fallos de consulta",()=>{
  const status=fs.readFileSync("status.js","utf8"),html=fs.readFileSync("status.html","utf8");
  assert.match(status,/Consulta no disponible/);
  assert.match(status,/GitHub limitó temporalmente las consultas/);
  assert.match(status,/run\.conclusion!=="success"/);
  assert.match(status,/update-widget-data\.yml/);
  assert.match(html,/motogp-schedule-data\.js/);
  assert.match(html,/f1-data\.js/);
  assert.match(status,/Calendario de F1/);
  assert.match(status,/Calendario de MotoGP/);
});

test("el generador y su workflow validan la salida de la agenda",()=>{
  const builder=fs.readFileSync("scripts/build_widget_data.js","utf8"),workflow=fs.readFileSync(".github/workflows/update-widget-data.yml","utf8");
  assert.match(builder,/requiredKeys/);
  assert.match(builder,/origin!==new URL\(siteBase\)\.origin/);
  assert.match(workflow,/Validar datos publicados para el widget/);
  assert.match(workflow,/Campo inválido/);
});

test("la app comunica pérdida y recuperación de conexión y ofrece reintento offline",()=>{
  const site=fs.readFileSync("site.js","utf8"),offline=fs.readFileSync("offline.html","utf8"),css=fs.readFileSync("diseno.css","utf8");
  assert.match(site,/navigator\.onLine/);
  assert.match(site,/addEventListener\("offline"/);
  assert.match(site,/addEventListener\("online"/);
  assert.match(site,/aria-live","polite"/);
  assert.match(offline,/Reintentar conexión/);
  assert.match(offline,/Abrir la versión guardada/);
  assert.match(css,/\.connection-notice\.is-offline/);
});

test("todas las páginas activas cargan la misma versión PWA",()=>{
  const pages=["index.html","directos.html","deportes.html","F1.html","MotoGP.html","sobremi.html","status.html"];
  const worker=fs.readFileSync("sw.js","utf8");
  const cssVersion=worker.match(/"\.\/diseno\.css\?v=([^"]+)"/)?.[1];
  assert(cssVersion,"la shell PWA debe declarar la versión activa de diseno.css");
  for(const page of pages){
    const html=fs.readFileSync(page,"utf8");
    assert.match(html,/site\.js\?v=20261102-connectivity1/,page);
    assert(html.includes(`diseno.css?v=${cssVersion}`),`${page} no usa la hoja de estilo de la shell PWA`);
  }
  const site=fs.readFileSync("site.js","utf8");
  assert.match(site,/beforeinstallprompt/);
  assert.match(site,/serviceWorker\.register/);
  assert.match(site,/updateViaCache:"none"/);
});

test("la mejora de rendimiento evita descargas y trabajo innecesarios",()=>{
  const f1=fs.readFileSync("F1.html","utf8");
  assert.doesNotMatch(f1,/laliga-calendar\.js|sports-data\.js/);
  for(const path of ["home.js","football.js"]){
    const source=fs.readFileSync(path,"utf8");
    assert.match(source,/method:"HEAD"/,`${path} no usa una comprobación ligera`);
    assert.doesNotMatch(source,/response\.text\(\)/,`${path} vuelve a descargar los resultados`);
  }
  const particles=fs.readFileSync("particles.js","utf8");
  assert.match(particles,/saveData/);
  assert.match(particles,/now-lastFrame<33/);
  assert.match(particles,/requestIdleCallback/);
  for(const path of ["home.js","football.js","champions.js","f1calendar.js"]){
    assert.match(fs.readFileSync(path,"utf8"),/document\.hidden/,`${path} sigue trabajando en segundo plano`);
  }
});

test("la jornada 7 refleja el calendario oficial publicado por LALIGA",()=>{const data=loadFootball();const matches=(data.laligaRounds[7]||[]).slice().sort((a,b)=>new Date(a.iso)-new Date(b.iso));assert.equal(matches.length,10);assert.ok(Number.isInteger(data.currentRound) && data.currentRound >= 1 && data.currentRound <= 38);assert.deepEqual(JSON.parse(JSON.stringify(matches.map(match=>[match.home,match.away,match.time]))),[["RCD Espanyol de Barcelona","Elche CF","21:00"],["CA Osasuna","Rayo Vallecano","14:00"],["Athletic Club","Deportivo Alavés","16:15"],["Celta","R. Racing Club","18:30"],["Sevilla FC","FC Barcelona","21:00"],["Getafe CF","Málaga CF","14:00"],["Atlético de Madrid","Real Madrid","16:15"],["RC Deportivo","Real Betis","18:30"],["Villarreal CF","Levante UD","18:30"],["Valencia CF","Real Sociedad","21:00"]]);});
test("la jornada 6 incluye todos los partidos oficiales del 15 de septiembre",()=>{
  const data=loadFootball();
  const matches=data.laligaRounds[6]||[];
  const day15=matches.filter(match=>match.iso?.startsWith("2026-09-15"));
  assert.equal(matches.length,10);
  assert.equal(JSON.stringify(day15.map(match=>[match.home,match.away,match.time])),JSON.stringify([
    ["Rayo Vallecano","RCD Espanyol de Barcelona","19:00"],
    ["Deportivo Alavés","Valencia CF","20:00"],
    ["Elche CF","Real Madrid","21:30"],
  ]));
  assert.ok(Number.isInteger(data.currentRound) && data.currentRound >= 1 && data.currentRound <= 38);
});

test("la fuente de datos de fútbol exige procedencia oficial",()=>{
  const laliga=fs.readFileSync("scripts/update_laliga_results.py","utf8");
  const champions=fs.readFileSync("scripts/update_champions.py","utf8");
  assert.match(laliga,/laliga\.com/);
  assert.match(laliga,/webview_payload/);
  assert.match(laliga,/FINISHED_STATES/);
  assert.match(champions,/standings\.uefa\.com/);
  assert.match(champions,/match\.uefa\.com\/v5\/matches/);
  assert.match(champions,/expected_finished/);
});
test("Champions contiene las 144 jornadas de fase liga y solo marca como finalizados los partidos con resultado",()=>{const fixtures=loadFixtures();assert.equal(fixtures.length,144);for(let round=1;round<=8;round++)assert.equal(fixtures.filter(match=>match.round===round).length,18);for(const match of fixtures){if(match.state==="finished")assert(Number.isInteger(match.homeScore)&&Number.isInteger(match.awayScore),`${match.home}–${match.away}`);}});
test("Champions sincroniza sus fixtures en el modelo que consume la interfaz",()=>{const context={};context.globalThis=context;vm.createContext(context);vm.runInContext(fs.readFileSync("champions-data.js","utf8")+"\nglobalThis.__championsData=championsData;",context);vm.runInContext(fs.readFileSync("champions-fixtures.js","utf8")+"\nglobalThis.__fixtures=officialChampionsFixtures;",context);const all=context.__championsData.rounds.flatMap(round=>round.matches||[]);assert.equal(all.length,144);for(let round=1;round<=8;round++)assert.equal((context.__championsData.rounds.find(item=>item.round===round)?.matches||[]).length,18);assert.equal(all.find(match=>match.home==="Real Madrid"&&match.away==="Inter")?.homeScore,2);});
test("Champions reutiliza el contrato de incidencias de LaLiga sin inventar eventos",()=>{
  const league=fs.readFileSync("football.js","utf8"),champions=fs.readFileSync("champions.js","utf8"),updater=fs.readFileSync("scripts/update_champions.py","utf8");
  assert.match(league,/details\?\.events/);
  assert.match(champions,/championsIncidentList/);
  assert.match(champions,/UEFA todavía no ha publicado las incidencias/);
  assert.match(updater,/match\.uefa\.com\/v5\/matches\/\{match_id\}\/events/);
  assert.match(updater,/"events": events/);
  assert.match(updater,/YELLOW_CARD/);
  assert.match(updater,/SUBSTITUTION/);
});
test("Champions no muestra alineaciones o estadísticas inventadas",()=>{
  const source=fs.readFileSync("champions.js","utf8");
  assert.match(source,/Pendiente de UEFA/);
  assert.match(source,/No se mostrarán datos inventados/);
});
test("el sincronizador actualiza horarios oficiales y sus cachés",()=>{
  const updater=fs.readFileSync("scripts/update_laliga_results.py","utf8");
  const workflow=fs.readFileSync(".github/workflows/update-laliga-results.yml","utf8");
  assert.match(updater,/CALENDAR_FILE/);
  assert.match(updater,/schedule_patch/);
  assert.match(updater,/active_round \+ 9/);
  assert.match(updater,/ensure_round/);
  assert.match(updater,/Jornada activa sincronizada automáticamente/);
  assert.match(updater,/laliga-calendar\\\.js/);
  assert.match(workflow,/node --check laliga-calendar\.js/);
  assert.match(workflow,/git add -- sports-data\.js laliga-current\.js laliga-calendar\.js/);
});

test("las automatizaciones solo publican desde main",()=>{
  const workflows=["update-laliga-results.yml","update-champions.yml","update-motogp-schedule.yml","update-referees.yml","update-widget-data.yml"];
  const mainGuard="if: github.ref == "+String.fromCharCode(39)+"refs/heads/main"+String.fromCharCode(39);
  for(const name of workflows){
    const source=fs.readFileSync(".github/workflows/"+name,"utf8");
    assert.ok(source.includes(mainGuard),name+" puede publicar desde una rama de pruebas");
    if(source.includes("  push:"))assert.ok(source.includes("branches: [main]"),name+" dispara automatizaciones fuera de main");
  }
});

test("el panel de estado reconoce el parón de F1 y MotoGP y detecta directos caducados",()=>{
  const source=fs.readFileSync("status.js","utf8");
  const fn=source.match(/function dataChecks\\(\\)\\{[\\s\\S]*?\\n\\}/)?.[0];
  assert(fn,"No se encontró dataChecks en status.js");
  const now=Date.parse("2026-12-13T20:00:00Z"),FixedDate=class extends Date{static now(){return now;}};
  const oldLive={state:"live",iso:new Date(now-181*60*1000).toISOString()};
  const scheduled={state:"scheduled",iso:new Date(now+86400000).toISOString()};
  const end=(competition,race)=>{const sessions=race.sessions||[];if(sessions.length)return Math.max(...sessions.map(session=>Date.parse(Array.isArray(session)?session[1]:session.start)+(Array.isArray(session)?session[2]:session.duration||90)*60000));return Date.parse(race.date)+3*86400000;};
  const context={Date:FixedDate,Number,footballData:{laligaRounds:{1:[oldLive,scheduled]}},officialChampionsFixtures:[{state:"scheduled"}],F1_CALENDAR:[{sessions:[["Carrera","2026-12-06T14:00:00Z",150]]}],window:{MotoGPSchedule:{calendar:[{date:"2026-11-27T09:00:00+01:00",sessions:[{start:"2026-11-29T13:00:00+01:00",duration:90}]}]}},motorsportRaceEnd:end};
  vm.createContext(context);
  vm.runInContext(fn+"\\nglobalThis.__checks=dataChecks();",context);
  const checks=context.__checks;
  const f1=checks.find(item=>item.label==="Calendario de F1"),moto=checks.find(item=>item.label==="Calendario de MotoGP"),live=checks.find(item=>item.label==="Partidos en directo");
  assert.equal(f1.ok,true);assert.match(f1.value,/Temporada 2026 finalizada/);
  assert.equal(moto.ok,true);assert.match(moto.value,/Temporada 2026 finalizada/);
  assert.equal(live.ok,false);assert.match(live.value,/1 atascados/);
});
