'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const load = (k,d) => { try { return JSON.parse(localStorage.getItem('diu24:'+k)) ?? d; } catch { return d; } };
const save = (k,v) => { try { localStorage.setItem('diu24:'+k, JSON.stringify(v)); } catch {} };
const esc = t => t.replace(/[&<>"]/g, c => '&#'+c.charCodeAt(0)+';');
const dirs = q => 'https://www.google.com/maps/dir/?api=1&travelmode=two-wheeler&destination='+encodeURIComponent(q);
const TILE = '<svg aria-hidden="true"><use href="#tile"/></svg>', ico = k => `<svg aria-hidden="true"><use href="#i-${k}"/></svg>`;
const clockOf = h => { const m = Math.round(h*60)%1440, H = Math.floor(m/60); return [`${H%12||12}:${String(m%60).padStart(2,'0')}`, H<12?'AM':'PM']; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let done = load('done',{}), pack = load('pack',{}), custom = load('custom',[]);
const firstOpen = () => Math.max(0, STOPS.findIndex(s => !done[s.id]));
let idx = STOPS.every(s => done[s.id]) ? STOPS.length-1 : firstOpen(), cur = STOPS[idx], flying = false, scene = null, tab = '';

// ---------- 3D ride ----------
const clockB = $('#clock b'), clockI = $('#clock i'); let shown = '', nightOn = null;
function setClock(h){ const [a,b] = clockOf(h); if (shown===a+b) return; shown=a+b; clockB.textContent=a; clockI.textContent=b; }
function setNight(){ const t = scene.tint(); if (t!==nightOn){ nightOn=t; $('#tour').style.setProperty('--tint',t); } }
let pinK = null, pinEls = [];
function onFrame(st, isFlying, night){ if (isFlying) setClock(st.h); setNight(night);
  (mePin?[...pinEls,mePin]:pinEls).forEach(({el,ll}) => { const p = scene.project(ll,.9); el.style.display = p.ok ? '' : 'none'; el.style.transform = `translate(${p.x}px,${p.y}px)`; }); }
try { if (window.createDiuScene) scene = createDiuScene($('#scene'), {onFrame}); } catch (e) { console.warn('3D unavailable', e); }

function paint(){ const s = cur, i = STOPS.indexOf(s), l = i>0 && LEGS[s.id];
  if (!flying) setClock(s.h);
  $('#words').innerHTML = `<h1>${s.title}</h1><p>${s.note}</p><div class="meta">${[s.meta, s.stay&&'Allow '+s.stay, s.extra?'Extra stop':l&&l.km+' km ride'].filter(Boolean).map(x => `<span>${x}</span>`).join('')}<span id="away" hidden></span></div>`; $('#words').scrollTop = 0; away();
  $('#go').href = dirs(s.q); $('#prev').disabled = i===0; $('#next').disabled = i===STOPS.length-1; seal(); track(); }
function seal(lay){ const d = !!done[cur.id]; $('#tour').classList.toggle('isdone',d); $('#done').setAttribute('aria-pressed',d); $('#seal').innerHTML = d?TILE:''; $('#seal').classList.toggle('lay',!!(lay&&d)); }
function track(){ const n = STOPS.filter(s => done[s.id]).length, w = $('#track'); w.setAttribute('aria-label',`${n} of ${STOPS.length} stops done`);
  if (!w.children.length) w.innerHTML = STOPS.map(s => `<i${s.id==='d2start'?' class="gap"':''}></i>`).join('');
  STOPS.forEach((s,i) => { const c = w.children[i].classList; c.toggle('here',s===cur); c.toggle('on',!!done[s.id]); }); }
function visit(s){ if (flying || s===cur) return; const from = cur, a = STOPS.indexOf(from), b = STOPS.indexOf(s); cur = s; if (b>=0) idx = b; closeSpot();
  if (!scene || calm || tab!=='tour'){ scene && scene.jump(s); paint(); return; }
  let path = null; if (a>=0 && b===a+1 && LEGS[s.id]) path = LEGS[s.id].p; else if (a>=0 && b===a-1 && LEGS[from.id]) path = [...LEGS[from.id].p].reverse();
  const same = from.ll.join()===s.ll.join(); const km = path ? LEGS[(b>a?s:from).id].km : 4;
  flying = true; $('#tour').classList.add('flying'); paint();
  scene.go(from, s, same?null:path, same?2200:Math.min(7000,3200+km*330), () => { flying=false; $('#tour').classList.remove('flying'); setClock(s.h); }); }
const step = d => { const n = idx+d; if (cur.extra) return visit(STOPS[Math.max(0,Math.min(STOPS.length-1, d>0?idx+1:idx))]); if (STOPS[n]) visit(STOPS[n]); };
$('#next').onclick = () => step(1); $('#prev').onclick = () => step(-1);
function toggle(id){ if (done[id]) delete done[id]; else done[id] = true; save('done',done); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(done[id]?[12,40,25]:10); }
$('#done').onclick = () => { if (flying) return; toggle(cur.id); const d = done[cur.id], was = cur; seal(true); track(); refreshPins();
  if (d) setTimeout(() => { if (cur===was && done[was.id] && tab==='tour') step(1); }, 1200); };
let sx=0, sy=0; $('#sheet').addEventListener('pointerdown', e => { sx=e.clientX; sy=e.clientY; }); $('#sheet').addEventListener('pointerup', e => { const x=e.clientX-sx, y=e.clientY-sy; if (Math.abs(x)>60 && Math.abs(x)>Math.abs(y)*1.6) step(x<0?1:-1); });
addEventListener('keydown', e => { if (tab!=='tour' || /INPUT/.test(e.target.tagName)) return; if (e.key==='ArrowRight') step(1); if (e.key==='ArrowLeft') step(-1); });

// food, cash, fuel pins inside the 3D view
function closeSpot(){ $('#spotCard').hidden = true; }
$('#nearBtn').onclick = () => { const o = $('#spotBtns').hidden; $('#spotBtns').hidden = !o; $('#nearBtn').setAttribute('aria-expanded',o); $('#nearBtn').textContent = o?'Close':'Nearby'; if (!o && pinK) $(`[data-k=${pinK}]`).click(); };
$$('#spotBtns button').forEach(b => b.onclick = () => { if (flying) return; const k = b.dataset.k; pinK = pinK===k?null:k; closeSpot(); $$('#spotBtns button').forEach(x => x.setAttribute('aria-pressed', x.dataset.k===pinK));
  $('#pins').innerHTML = ''; pinEls = !pinK ? [] : SPOTS.filter(s => s.k===pinK && s.ll).map(s => { const el = document.createElement('button'); el.className = 'p3 '+s.k; el.setAttribute('aria-label',s.name); el.innerHTML = `<span>${ico(s.k)}</span>`;
    el.onclick = () => { const c = $('#spotCard'); c.innerHTML = `<div><b>${s.name}</b><small>${s.note}</small></div><a target="_blank" rel="noopener" href="${dirs(s.q||s.name+' Diu')}">Go</a><button aria-label="Close">${ico('x')}</button>`; c.hidden = false; c.querySelector('button').onclick = closeSpot; }; $('#pins').append(el); return {el, ll:s.ll}; });
  if (scene){ if (!pinK) scene.jump(cur); else if (pinK==='fuel') scene.look({tx:(70.956-70.937)*1041.3, tz:-(20.7125-20.712)*1105.7, az:0, d:32, el:42, uAz:0,uEl:0,uZ:1}); else { const west = STOPS.indexOf(cur)===14 && pinK==='food'; if (!west) scene.look({tx:(70.9875-70.937)*1041.3, tz:-(20.7160-20.712)*1105.7, az:0, d:15, el:46, uAz:0,uEl:0,uZ:1}); } } });

// ---------- plan ----------
function rows(pop){ const n = STOPS.filter(s => done[s.id]).length; $('#listSub').textContent = n===STOPS.length ? 'Every tile laid. That was Diu.' : `Finish a stop, lay a tile. ${n} of ${STOPS.length} so far.`;
  const row = (s,i) => { const l = i>0 && LEGS[s.id]; return `<div class="row ${done[s.id]?'on':''} ${s===cur?'cur':''}"><button class="slot ${pop===s.id?'pop':''}" data-id="${s.id}" aria-pressed="${!!done[s.id]}" aria-label="${done[s.id]?'Undo':'Mark done'}: ${esc(s.title)}">${done[s.id]?TILE:i<0?'+':i+1}</button><button class="txt" data-see="${s.id}"><b>${s.title}</b><small>${[l&&l.km+' km',s.meta].filter(Boolean).join('. ')||'&nbsp;'}</small><time>${s.extra?'':clockOf(s.h).join(' ')}</time></button></div>`; };
  $('#rows').innerHTML = '<h2>Today</h2>'+STOPS.filter(s=>!s.day).map(s=>row(s,STOPS.indexOf(s))).join('')+'<h2>Tomorrow, until 11 AM</h2>'+STOPS.filter(s=>s.day).map(s=>row(s,STOPS.indexOf(s))).join('')+'<h2>If there is time</h2>'+row(EXTRA,-1)+'<button class="quiet" id="clearPlan">Clear all tiles</button>';
  $('#clearPlan').onclick = () => { if (confirm('Clear every finished stop?')){ done={}; save('done',done); rows(); paint(); refreshPins(); } }; }
$('#rows').onclick = e => { const t = e.target.closest('[data-id]'), v = e.target.closest('[data-see]');
  if (t){ const id = t.dataset.id; toggle(id); rows(done[id]?id:null); paint(); refreshPins(); $(`[data-id="${id}"]`).focus({preventScroll:true}); }
  if (v){ const s = [...STOPS,EXTRA].find(x => x.id===v.dataset.see); show('tour'); setTimeout(() => visit(s), 60); } };

// ---------- flat map ----------
let map, drawn, street, meDot; const markers = {}, layers = {};
const pinIcon = s => L.divIcon({className:'',html:`<div class="pin ${done[s.id]?'done':s.id==='start'?'home':''}">${s.extra?'+':STOPS.indexOf(s)+1}</div>`,iconSize:[36,36],iconAnchor:[18,18],popupAnchor:[0,-12]});
function refreshPins(){ if (!map) return; [...STOPS,EXTRA].forEach(s => { if (['park','d2start','checkout','return'].includes(s.id)) return;
  const h = `<b>${s.title}</b>${s.extra?'':clockOf(s.h).join(' ')+'. '}${s.meta||''}<br><a class="call" target="_blank" rel="noopener" href="${dirs(s.q)}">Directions</a>`;
  if (markers[s.id]) markers[s.id].setIcon(pinIcon(s)); else markers[s.id] = L.marker(s.ll,{icon:pinIcon(s),title:s.title}).addTo(map).bindPopup(h); }); }
const fitAll = () => map.fitBounds(L.latLngBounds(STOPS.map(s => s.ll)),{padding:[24,24],animate:false}), fitTown = () => map.fitBounds([[20.7095,70.979],[20.7195,70.998]],{padding:[14,14],animate:false});
function setStyle(v){ const d = v!=='street'; map.removeLayer(d?street:drawn); (d?drawn:street).addTo(map); map.getContainer().classList.toggle('street',!d); $('#style').textContent = d?'Streets':'Drawing'; save('style',d?'drawn':'street'); }
function initMap(){ map = L.map('map',{zoomControl:false,zoomSnap:.25,minZoom:10,maxZoom:18}).setView([20.714,70.95],13);
  map.createPane('drawn').style.zIndex = 210; const art = map.createPane('art'); art.style.zIndex = 220; art.style.pointerEvents = 'none';
  map.attributionControl.setPrefix(false).addAttribution('© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>');
  drawn = drawnMap(map); street = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}); setStyle(load('style','drawn'));
  STOPS.forEach((s,i) => i && LEGS[s.id] && L.polyline(LEGS[s.id].p,{color:s.day?'#b5652b':'#1b3fb8',weight:3.5,opacity:.8,dashArray:s.day?'1 7':'9 7'}).addTo(map));
  const far = () => map.getContainer().classList.toggle('far',map.getZoom()<13.5); map.on('zoomend',far); far();
  ['food','cash','fuel'].forEach(k => { layers[k] = L.layerGroup(SPOTS.filter(s => s.k===k && s.ll).map(s => L.marker(s.ll,{zIndexOffset:-500,title:s.name,icon:L.divIcon({className:'',html:`<div class="pin sm ${k}">${ico(k)}</div>`,iconSize:[34,34],iconAnchor:[17,17],popupAnchor:[0,-11]})}).bindPopup(`<b>${s.name}</b>${s.note}<br><a class="call" target="_blank" rel="noopener" href="${dirs(s.q||s.name+' Diu')}">Directions</a>`))).addTo(map); });
  refreshPins(); drawMe(); }
$('#fit').onclick = fitAll; $('#town').onclick = fitTown; $('#style').onclick = () => setStyle(map.hasLayer(drawn)?'street':'drawn');
$$('[data-layer]').forEach(b => b.onclick = () => { const k = b.dataset.layer, l = layers[k]; if (map.hasLayer(l) && map.getZoom()>=13.5) map.removeLayer(l); else { l.addTo(map); if (map.getZoom()<13.5) k==='fuel' ? map.setView([20.7143,70.958],14,{animate:false}) : fitTown(); } b.setAttribute('aria-pressed',map.hasLayer(l)); });

// ---------- live location (stays on this phone) ----------
let me = null, watch = null, wantMe = false, centre = false, mePin = null, sayT;
function say(t){ const e = $('#say'); e.textContent = t; e.hidden = false; clearTimeout(sayT); sayT = setTimeout(() => e.hidden = true, 4500); }
const kmTo = ll => { const r = Math.PI/180, x = (ll[1]-me[1])*r*Math.cos((ll[0]+me[0])/2*r), y = (ll[0]-me[0])*r; return 6371*Math.hypot(x,y); };
const near = () => !!me && kmTo([20.714,70.95])<30;
function away(){ const e = $('#away'); if (!e) return; const on = near(); e.hidden = !on; if (on){ const k = kmTo(cur.ll); e.textContent = k<.1 ? 'You are here' : (k<1 ? Math.round(k*100)*10+' m' : k.toFixed(1)+' km')+' from you'; } }
function drawMe(){ away(); const on = near(); if (on) $('#say').hidden = true;
  if (on && scene && !mePin){ const el = document.createElement('div'); el.className = 'me3'; el.textContent = 'You'; $('#tour').insertBefore(el,$('#sheet')); mePin = {el,ll:me}; } if (mePin){ if (on) mePin.ll = me; else { mePin.el.remove(); mePin = null; } }
  if (!map) return; if (!on){ if (meDot){ meDot.remove(); meDot = null; } return; }
  if (meDot) meDot.setLatLng(me); else meDot = L.marker(me,{interactive:false,zIndexOffset:1000,icon:L.divIcon({className:'',html:'<div class="me"></div>',iconSize:[16,16],iconAnchor:[8,8]})}).addTo(map); }
function lit(v){ $$('.gps').forEach(b => b.setAttribute('aria-pressed',v)); }
function watchOff(){ if (watch!==null) navigator.geolocation.clearWatch(watch); watch = null; }
function watchOn(){ if (watch!==null) return; watch = navigator.geolocation.watchPosition(p => { if (!wantMe) return; me = [p.coords.latitude,p.coords.longitude]; drawMe();
    if (centre){ centre = false; if (!near()) say(`You are ${Math.round(kmTo([20.714,70.95])).toLocaleString()} km from Diu. Your dot shows once you arrive.`); else if (tab==='map2d') map.setView(me,15); } },
  e => { if (e.code===1){ wantMe = false; watchOff(); lit(false); say('Location is off. Allow it for this app in phone settings.'); } else if (centre) say('Still looking for GPS. Step into the open.'); }, {enableHighAccuracy:true,timeout:15000,maximumAge:5000}); }
$$('.gps').forEach(b => b.onclick = () => { if (!navigator.geolocation) return say('This phone does not share location.');
  if (wantMe){ if (tab==='map2d' && near() && !map.getBounds().contains(me)) return map.setView(me,15); wantMe = false; me = null; watchOff(); lit(false); drawMe(); return; }
  wantMe = centre = true; lit(true); watchOn(); });
document.addEventListener('visibilitychange', () => { if (wantMe) document.hidden ? watchOff() : watchOn(); });

// ---------- kit ----------
const tel = n => 'tel:'+n.replace(/ /g,'');
const phone = ([n,t]) => `<div class="line"><div><b>${esc(n)}</b><small>${t}</small></div><a class="call" href="${tel(t)}">Call</a></div>`;
const spot = s => `<div class="line"><div><b>${s.name}</b><small>${s.note}</small></div><a class="call alt" target="_blank" rel="noopener" href="${dirs(s.q||s.name+' Diu')}">Go</a></div>`;
// ---------- download: phone's own install prompt when it has one, else clear steps ----------
let installEvt = null, installed = matchMedia('(display-mode: standalone)').matches || !!navigator.standalone, saved = false;
const getBtns = () => $$('[data-get]').forEach(b => { b.hidden = installed; b.onclick = getApp; });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
addEventListener('appinstalled', () => { installed = true; installEvt = null; $('#how').close(); getBtns(); say('Downloaded. Find Diu on your home screen.'); });
function savedNote(){ $('#howO').textContent = saved ? 'Already saved on this phone, so it opens without internet.' : 'Still saving for offline use. Stay on internet a moment.'; }
async function getApp(){ if (installEvt){ const e = installEvt; installEvt = null; try { await e.prompt(); await e.userChoice; return; } catch {} }
  const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints>1), chrome = /CriOS/.test(ua), other = ios && !/Safari/.test(ua);
  $('#howS').innerHTML = (ios ? [...(other?['Open this page in <b>Chrome</b> or <b>Safari</b> first.']:[]),chrome?'Tap <b>Share</b>, the square with an up arrow, beside the web address.':'Tap <b>Share</b>, the square with an up arrow. On newer iPhones it is inside the <b>•••</b> button.','Scroll down and tap <b>Add to Home Screen</b>.','Tap <b>Add</b>, then open Diu once from its new icon.'] : ['Open this page in <b>Chrome</b>.','Tap the <b>⋮</b> menu at the top right.','Tap <b>Install app</b> or <b>Add to Home screen</b>.','Open Diu once from its new icon.']).map(x => `<li><span>${x}</span></li>`).join('');
  savedNote(); $('#how').showModal(); }
$('#howX').onclick = () => $('#how').close();
function kit(){ const of = k => SPOTS.filter(s => s.k===k).map(spot).join('');
  $('#kit').innerHTML = `<h1>Kit</h1>${installed?'<p class="text">App is installed on this phone and opens without internet.</p>':`<button class="getapp" data-get>${ico('get')}Download app</button>`}
  <h2>Pack</h2>${[...PACK,...custom].map((t,i) => `<button class="pack ${pack[t]?'on':''}" data-i="${i}" aria-pressed="${!!pack[t]}"><span class="slot">${pack[t]?TILE:''}</span>${esc(t)}</button>`).join('')}<div class="add"><input id="newItem" aria-label="Add an item" placeholder="Something else"><button class="call" id="addItem">Add</button></div>
  <h2>Dream Vision Guest House</h2>${phone(['Front desk, day and night','+91 99094 36079'])}<div class="line"><div><b>Dr. Kelkar Road</b><small>Opposite Telephone Exchange (BSNL), Diu 362520</small></div><a class="call alt" target="_blank" rel="noopener" href="${dirs(HOME_Q)}">Go</a></div>
  <ul class="text"><li>Check in from 12 PM, out by 10 AM.</li><li>Quiet hours 11 PM to 7 AM.</li><li>No meals, plates or cutlery. Swiggy delivers.</li><li>Free drinking water and Wi-Fi in the common area.</li><li>Parking is not supervised, so lock the scooty.</li></ul>
  ${CONTACTS.map(([h,l]) => `<h2>${h}</h2>${l.map(phone).join('')}`).join('')}
  <h2>Food</h2>${of('food')}<h2>Cash</h2>${of('cash')}<h2>Fuel</h2>${of('fuel')}
  <p class="text">Food, bank and fuel listings can be out of date. Check Google Maps before you ride.</p>
  <p class="text">Based on the Dream Vision Guest House guide. Map data © OpenStreetMap contributors. Finished stops are saved on this phone only.</p>
  <button class="quiet" id="replay">Replay the opening</button><button class="quiet" id="clearPack">Clear packing</button>`;
  $('#addItem').onclick = () => { const v = $('#newItem').value.trim(); if (!v) return; if (![...PACK,...custom].includes(v)) custom.push(v); save('custom',custom); keep(kit); }; $('#newItem').onkeydown = e => { if (e.key==='Enter') $('#addItem').click(); };
  $('#clearPack').onclick = () => { pack={}; save('pack',pack); keep(kit); }; $('#replay').onclick = () => { show('tour'); intro(); }; getBtns(); }
const keep = f => { const y = $('#kit').scrollTop; f(); $('#kit').scrollTop = y; };
$('#kit').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const t = [...PACK,...custom][b.dataset.i]; pack[t] ? delete pack[t] : pack[t]=true; save('pack',pack); keep(kit); });

// ---------- tabs ----------
function show(t){ if (t==='tour' && !scene) $('#tour').classList.add('flat'); tab = t; $$('.view').forEach(v => v.hidden = v.id!==t); $$('nav button').forEach(b => b.dataset.tab===t ? b.setAttribute('aria-current','page') : b.removeAttribute('aria-current'));
  if (scene) t==='tour' ? scene.start() : scene.stop(); if (t==='list') rows(); if (t==='kit') kit(); if (t==='map2d'){ const f = !map; if (f) initMap(); setTimeout(() => { map.invalidateSize(); if (f) fitAll(); }, 40); } }
$$('nav button').forEach(b => b.onclick = () => { if (flying && b.dataset.tab!=='tour') return; show(b.dataset.tab); });
document.addEventListener('visibilitychange', () => { if (!scene) return; document.hidden ? scene.stop() : tab==='tour' && scene.start(); });

function intro(){ const el = $('#intro'); el.hidden = false; el.classList.remove('bye'); document.body.classList.add('introing'); if (scene){ scene.size(); scene.pose(); }
  $('#begin').onclick = () => { save('seen',1); el.classList.add('bye'); document.body.classList.remove('introing'); setTimeout(() => el.hidden = true, 950); if (!scene) return; scene.size();
    if (calm) return scene.jump(cur); flying = true; $('#tour').classList.add('flying'); scene.intro(cur,5200,() => { flying=false; $('#tour').classList.remove('flying'); setClock(cur.h); }); }; }

if (scene) scene.jump(cur);
paint(); show(scene?'tour':'list'); if (!load('seen',0) && scene) intro();
if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(() => {}); navigator.serviceWorker.ready.then(() => { saved = true; savedNote(); }); }
getBtns();
window.__diu = {scene:() => scene, visit, STOPS};
