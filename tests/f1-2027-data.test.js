"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const test=require("node:test");
const root=path.join(__dirname,"..","data","f1","2027");
const read=name=>JSON.parse(fs.readFileSync(path.join(root,name),"utf8"));

test("la base F1 2027 contiene 24 rondas y 10 fines de semana Sprint",()=>{
  const season=read("season.json"),calendar=read("calendar.json");
  assert.equal(season.season,2027);
  assert.equal(calendar.events.length,24);
  assert.deepEqual(calendar.events.map(e=>e.round),Array.from({length:24},(_,i)=>i+1));
  assert.equal(calendar.events.filter(e=>e.sprint).length,10);
  assert.equal(new Set(calendar.events.map(e=>e.id)).size,24);
  for(const event of calendar.events){
    assert.match(event.weekend.start,/^2027-\d{2}-\d{2}$/);
    assert.match(event.weekend.end,/^2027-\d{2}-\d{2}$/);
    assert.ok(event.name && event.circuit && event.location && event.country);
  }
});

test("el calendario incluye horarios oficiales locales y conversiones con zona horaria",()=>{
  const calendar=read("calendar.json");
  assert.ok(calendar.sessionTimesSource && calendar.sessionTimesVerifiedAt);
  assert.equal(calendar.events.filter(e=>e.sessionTimes?.race && e.sessionTimes?.qualifying && e.timezone).length,24);
  assert.equal(calendar.events.filter(e=>e.sprint && e.sessionTimes?.sprint).length,10);
  assert.equal(calendar.events.filter(e=>!e.sprint && e.sessionTimes?.sprint===null).length,14);
  for(const event of calendar.events){
    assert.ok(/^\d{2}:\d{2}$/.test(event.sessionTimes.race));
    assert.ok(/^\d{2}:\d{2}$/.test(event.sessionTimes.qualifying));
    assert.ok(event.timezone.includes("/"));
  }
});

test("las fichas de circuito cubren las 24 rondas sin inventar datos técnicos",()=>{
  const calendar=read("calendar.json"),circuits=read("circuits.json");
  const publishedDirectionCounts={
    bahrain:[9,6],"saudi-arabia":[11,16],japan:[10,8],china:[9,7],miami:[7,12],
    austria:[7,3],"great-britain":[10,8],hungary:[8,6],italy:[7,4],
    portugal:[9,6],turkiye:[6,8],qatar:[10,6],"abu-dhabi":[7,9]
  };
  assert.equal(circuits.items.length,24);
  for(const event of calendar.events){
    const circuit=circuits.items.find(item=>item.id===event.id);
    assert.ok(circuit,"Falta ficha de "+event.id);
    assert.equal(circuit.round,event.round);
    assert.equal(circuit.country,event.country);
    assert.equal(circuit.turns.right+circuit.turns.left,circuit.turns.total);
    if(publishedDirectionCounts[circuit.id]) assert.deepEqual([circuit.turns.right,circuit.turns.left],publishedDirectionCounts[circuit.id]);
    assert.deepEqual(circuit.analysis.curve_directions,{right:circuit.turns.right,left:circuit.turns.left});
    assert.equal(circuit.analysis.curve_types.fast+circuit.analysis.curve_types.medium+circuit.analysis.curve_types.slow,circuit.turns.total);
    assert.equal(circuit.analysis.overtaking_points,circuit.analysis.overtaking_locations.length);
    assert.ok(circuit.analysis.reference_season>=2021);
    assert.ok(circuit.analysis.source);
    assert.ok(["telemetry_and_geometry","technical_estimate"].includes(circuit.analysis.basis));
    if(circuit.lap_records.official_race!==null){
      assert.match(circuit.lap_records.official_race.time,/^\d:\d{2}\.\d{3}$/);
      assert.ok(circuit.lap_records.official_race.driver);
      assert.ok(circuit.lap_records.official_race.year>=1950);
    }
    assert.equal(circuit.lap_records.absolute,null);
    assert.ok(["pending","partial","verified"].includes(circuit.verificationStatus));
    assert.ok(circuit.images.track_map && circuit.images.track_map_source);
    assert.ok(circuit.technical_profile.highlights.length>=1);
    assert.ok(circuit.technical_profile.source);
    assert.ok(circuit.race_statistics_reference_year>=2020);
    if(circuit.sectors.length){
      assert.equal(circuit.sectors.length,3);
      assert.deepEqual(circuit.sectors.map(s=>s.number),[1,2,3]);
      assert.ok(circuit.sectors.every(s=>s.length_km>0 && s.reference_season>=2020 && s.source));
      const sectorTotal=circuit.sectors.reduce((sum,s)=>sum+s.length_km,0);
      assert.ok(Math.abs(sectorTotal-circuit.length_km)<0.02,"La suma de sectores debe aproximarse a la longitud FIA: "+circuit.id);
    }
    if(circuit.length_km!==null){
      assert.ok(circuit.length_km>0);
      assert.ok(circuit.sources.length>=1);
    }
  }
  assert.equal(circuits.items.filter(c=>c.race_laps!==null).length,24);
  assert.equal(circuits.items.filter(c=>c.race_distance_km!==null).length,24);
  assert.equal(circuits.items.filter(c=>c.lap_records.official_race!==null).length,23);
  assert.equal(circuits.items.filter(c=>c.turns.total!==null).length,24);
  assert.equal(circuits.items.filter(c=>c.history.first_f1_race_year!==null).length,24);
  assert.equal(circuits.items.filter(c=>c.images.track_map!==null).length,24);
  assert.equal(circuits.items.filter(c=>c.technical_profile?.highlights?.length).length,24);
  assert.equal(circuits.items.filter(c=>c.sectors.length===3).length,19);
  // Estos cinco trazados quedan sin longitudes de sector documentadas.
  assert.deepEqual(circuits.items.filter(c=>c.sectors.length===0).map(c=>c.id).sort(),["azerbaijan","bahrain","portugal","saudi-arabia","turkiye"]);
  assert.equal(circuits.items.filter(c=>c.coordinates!==null).length,24);
  for(const circuit of circuits.items){
    if(circuit.coordinates!==null){
      assert.ok(Number.isFinite(circuit.coordinates.latitude) && circuit.coordinates.latitude>=-90 && circuit.coordinates.latitude<=90);
      assert.ok(Number.isFinite(circuit.coordinates.longitude) && circuit.coordinates.longitude>=-180 && circuit.coordinates.longitude<=180);
      assert.equal(circuit.coordinates.precision,"approximate_circuit_centre");
      assert.ok(circuit.coordinates.source);
    }
  }
});

test("la parrilla conserva los 22 pilotos y las 11 escuderías",()=>{
  const drivers=read("drivers.json"),teams=read("teams.json");
  assert.equal(drivers.items.length,22);
  assert.equal(teams.items.length,11);
  const driverIds=drivers.items.map(d=>d.id);
  const teamIds=teams.items.map(t=>t.id);
  assert.equal(new Set(driverIds).size,22);
  assert.equal(new Set(teamIds).size,11);
  assert.equal(new Set(drivers.items.map(d=>d.number)).size,22);
  assert.ok(drivers.items.every(d=>Number.isInteger(d.number) && d.number>0));
  assert.ok(teams.items.every(t=>typeof t.powerUnit==="string" && t.powerUnit.length>0));
  for(const driver of drivers.items){
    assert.ok(teamIds.includes(driver.teamId),"Escudería inexistente para "+driver.id);
  }
  for(const team of teams.items){
    assert.equal(team.drivers.length,2,"La escudería debe tener dos pilotos: "+team.id);
    for(const id of team.drivers){
      assert.ok(driverIds.includes(id),"Piloto inexistente "+id+" en "+team.id);
      assert.equal(drivers.items.find(d=>d.id===id).teamId,team.id);
    }
  }
  assert.equal(new Set(teams.items.flatMap(t=>t.drivers)).size,22);
  assert.ok(!JSON.stringify(teams).includes("polеPositions"),"Se ha detectado una clave con letra cirílica");
});

test("los 22 perfiles tienen fotografía y atribución con licencia",()=>{
  const drivers=read("drivers.json");
  assert.equal(drivers.items.length,22);
  for(const driver of drivers.items){
    assert.ok(driver.portrait.startsWith("https://commons.wikimedia.org/wiki/Special:FilePath/"));
    assert.ok(driver.portraitCredit?.author);
    assert.ok(driver.portraitCredit?.license);
    assert.ok(driver.portraitCredit?.url?.startsWith("https://commons.wikimedia.org/wiki/File:"));
  }
});

test("resultados y clasificaciones admiten comenzar vacíos antes de la temporada",()=>{
  const standings=read("standings.json"),results=read("results.json");
  assert.deepEqual(standings.drivers,[]);
  assert.deepEqual(standings.constructors,[]);
  assert.deepEqual(results.events,[]);
});

test("la parrilla F1 2027 carga la versión Racing Pulse incluida en la caché PWA",()=>{
  const page=fs.readFileSync(path.join(__dirname,"..","F1-2027-preview.html"),"utf8");
  const serviceWorker=fs.readFileSync(path.join(__dirname,"..","sw.js"),"utf8");
  const stylesheet=page.match(/f1-2027-preview\\.css\\?v=(\\d+)/);
  assert.ok(stylesheet,"La parrilla debe enlazar su hoja de estilos");
  assert.ok(serviceWorker.includes(`./f1-2027-preview.css?v=${stylesheet[1]}`),"La caché PWA debe precargar la misma versión de estilos");
});
