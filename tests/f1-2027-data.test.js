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
});
test("las fichas de circuito incluyen todas las rondas sin inventar datos técnicos",()=>{
  const calendar=read("calendar.json"),circuits=read("circuits.json");
  assert.equal(circuits.items.length,24);
  for(const event of calendar.events){
    const circuit=circuits.items.find(item=>item.id===event.id);
    assert(circuit, "Falta ficha de "+event.id);
    assert.equal(circuit.round,event.round);
    assert.equal(circuit.turns.right,null);
    assert.equal(circuit.turns.left,null);
    assert.equal(circuit.lap_records.official_race,null);
    assert.equal(circuit.lap_records.absolute,null);
    assert.equal(circuit.verificationStatus,"pending");
  }
});
test("los perfiles de pilotos y equipos parciales están enlazados y trazables",()=>{
  const drivers=read("drivers.json").items,teams=read("teams.json").items;
  assert.equal(drivers.length,22);
  assert.equal(teams.length,11);
  assert.equal(new Set(drivers.map(d=>d.id)).size,22);
  assert.equal(new Set(teams.map(t=>t.id)).size,11);
  for(const driver of drivers){
    assert(driver.id && driver.fullName && driver.teamId);
    assert(driver.sources.length>=2);
    assert(teams.some(team=>team.id===driver.teamId && team.drivers.includes(driver.id)));
  }
  assert.equal(drivers.find(d=>d.id==="lewis-hamilton").dateOfBirth,"1985-01-07");
  assert.equal(drivers.find(d=>d.id==="lewis-hamilton").number,44);
  assert.equal(drivers.find(d=>d.id==="lando-norris").number,null);
  assert.equal(drivers.find(d=>d.id==="fernando-alonso").career.worldTitles,2);
  assert.equal(drivers.find(d=>d.id==="rafael-camara").career.debutSeason,2027);
  assert.equal(drivers.find(d=>d.id==="sergio-perez").career.raceWins,6);
  assert.equal(drivers.find(d=>d.id==="valtteri-bottas").career.raceWins,10);
});
test("resultados y clasificación permanecen vacíos hasta validación",()=>{
  assert.deepEqual(read("standings.json").drivers,[]);
  assert.deepEqual(read("standings.json").constructors,[]);
  assert.deepEqual(read("results.json").events,[]);
});
