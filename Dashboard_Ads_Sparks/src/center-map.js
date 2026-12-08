/* Schematic geography from user-supplied addresses. Never infer branch-level outcomes. */
const CENTER_LOCATIONS=[
 ...[['KGD','Kelapa Gading','Jl. Boulevard Timur No.30-34, Pegangsaan Dua, Jakarta Utara'],['STR','Sunter','Jl. Danau Sunter Utara No.F.20 29, Jakarta Utara'],['PLM','Pulomas','Jl. Kayu Putih Raya No.1, Jakarta Timur']].map(([code,name,address])=>({code,name,region:'metro',sites:[[name,address]]})),
 {code:'TJD',name:'Tanjung Duren',region:'metro',sites:[['Tanjung Duren','Jl. Tanjung Duren Raya No.356–357, Jakarta Barat 11470']]},
 {code:'TMP',name:'Taman Palem',region:'metro',sites:[['Taman Palem','Citra 3 Extension Blok F2 C1–C8, C50–C52, Jl. Palem Raja Barat, Pegadungan, Jakarta Barat 11830']]},
 {code:'KLM',name:'Kalimalang',region:'metro',sites:[['Kalimalang','Ruko Kalimalang Mas Blok E7 B1–B2, Jl. Kalimalang Raya, Pondok Bambu, Jakarta Timur 13430']]},
 {code:'PJT',name:'Pejaten',region:'metro',sites:[['Pejaten','Jl. Pejaten Raya No.33, Jati Padang, Pasar Minggu, Jakarta Selatan 12540']]},
 {code:'TBT',name:'Tebet',region:'metro',sites:[['Tebet','Jl. Tebet Barat Dalam No.39, Jakarta Selatan 12810']]},
 {code:'KMG',name:'Kemang',region:'metro',sites:[['Kemang','Jl. Ampera Raya No.37, Cilandak Timur, Pasar Minggu, Jakarta Selatan']]},
 {code:'BGR',name:'Pajajaran',region:'metro',sites:[['Pajajaran','Jl. Raya Pajajaran No.10, Babakan, Bogor Tengah 16128']]},
 {code:'BTY',name:'Taman Yasmin',region:'metro',sites:[['Taman Yasmin','Ruko Permata Yasmin No.14, Cilendek, Bogor Barat 16112']]},
 {code:'CBN',name:'Cibinong',region:'metro',sites:[['Cibinong','Jl. Tegar Beriman No.44, Tengah, Cibinong, Kabupaten Bogor 16914']]},
 {code:'DPK',name:'Depok',region:'metro',shared:true,sites:[['Margonda','Jl. Margonda No.283, Kemiri Muka, Beji, Depok 16423'],['Siliwangi','Graha Semesta, Jl. Sersan Anning No.74A, Pancoran Mas, Depok 16431']]},
 {code:'BSD',name:'BSD',region:'metro',sites:[['BSD','Ruko Pasar Modern Timur No.15–16A, Jl. Letnan Sutopo, Serpong, Tangerang Selatan 15310']]},
 {code:'TCT',name:'TangCity',region:'metro',sites:[['TangCity','Ruko Citypark Blok G No.17, Jl. Perintis Kemerdekaan, Tangerang 15118']]},
 {code:'GLK',name:'Greenlake',region:'metro',sites:[['Greenlake','Ruko Korean Town No.38, 50, 52, 56, 58, 60, 62 & 66, Jl. Greenlake City Boulevard, Cipondoh, Tangerang 15147']]},
 {code:'BTR',name:'Bintaro',region:'metro',sites:[['Bintaro','Jl. Jend. Sudirman, Pondok Jaya, Pondok Aren, Tangerang Selatan 15229']]},
 {code:'BKP',name:'Kemang Pratama',region:'metro',sites:[['Kemang Pratama','Jl. Kemang Pratama Raya No.B9, Bojong Rawalumbu, Bekasi 17116']]},
 {code:'BHI',name:'Harapan Indah',region:'metro',sites:[['Harapan Indah','Mega Office Park Blok OP 3 No.9, Jl. Harapan Indah Boulevard, Medan Satria, Bekasi 17132']]},
 {code:'CKR',name:'Cikarang',region:'metro',sites:[['Cikarang','Jl. Sriwijaya No.16, Cibatu, Cikarang Selatan 17530']]},
 {code:'BDS',name:'Bandung Setiabudi',region:'bandung',atlas:'setiabudi',brand:'English',sites:[['Bandung Setiabudi','Setiabudi, Bandung · Shared with Sparks Music']]},
 {code:'BDG',name:'Bandung Merdeka',region:'bandung',sites:[['Bandung Merdeka','Jl. LLRE Martadinata No.227, Merdeka, Sumurbandung, Bandung 40113']]},
 {code:'YOG',name:'Yogyakarta',region:'yogya',sites:[['Yogyakarta','Jl. Colombo No.83, Karang Malang, Caturtunggal, Depok, Sleman, DIY 55281']]},
 {code:'SGB',name:'Gubeng',region:'surabaya',sites:[['Gubeng','Jl. Sulawesi No.39, Gubeng, Surabaya 60281']]},
 {code:'SKL',name:'Klampis',region:'surabaya',sites:[['Klampis','Jl. Klampis Jaya No.3E–3G, Klampis Ngasem, Sukolilo, Surabaya 60117']]},
 {code:'MDN',name:'Medan',region:'medan',sites:[['Medan','Jl. Prof. H.M. Yamin SH No.94, sudut Jl. M.H. Thamrin, Sidodadi, Medan Timur']]},
 {code:'MKS',name:'Makassar',region:'makassar',sites:[['Makassar','Jl. Sungai Saddang Lama No. D15, Maricaya Baru, Makassar 90141']]},
 {code:'SDJ',name:'Sidoarjo',region:'sidoarjo',sites:[['Sidoarjo','Jl. Kahuripan Raya Kav. 27A, Entalsewu, Buduran, Sidoarjo 61226']]},
 {code:'BLI',name:'Kuta',region:'bali',sites:[['Kuta','Jl. Sunset Road No.169A, Kuta, Badung, Bali 80361']]}
];
// Knowledge supplies the area. Only branches with a verified address have a site entry.
for(const [code,name,area,region] of [
 ['CBR','Cibubur','Cibubur, Jabodetabek','metro'],
 ['DSW','Sawangan','Sawangan, Depok','metro'],
 ['TMI','Tamini Square','Tamini Square, Jakarta Timur','metro'],
 ['TMN','Tamini Square','Tamini Square, Jakarta Timur','metro'],
 ['CNR','Cinere','Cinere, Depok','metro'],
 ['PPN','Pondok Pinang','Pondok Pinang, Jakarta Selatan','metro'],
 ['SMG','Semarang','Kota Semarang, Jawa Tengah','semarang'],
 ['SBY','Surabaya','Kota Surabaya, Jawa Timur','surabaya']
]){
 CENTER_LOCATIONS.push({code,name,area,region,sites:[],locationNote:area+' · Area-level location'});
}
// Member addresses describe the coverage. Each cluster retains only its own ad rows.
for(const [code,name,area,region,members] of [
 ['CL.JU','North Jakarta','Jakarta Utara','metro',['KGD','STR','PLM']],
 ['CL.JB','West Jakarta','Jakarta Barat','metro',['TJD','GLK','TMP']],
 ['CL.TGR','Tangerang','Tangerang Raya','metro',['BSD','BTR','TCT']],
 ['CL.JKS','South Jakarta','Jakarta Selatan','metro',['TBT','KMG','PJT']],
 ['CL.BKS','Bekasi','Bekasi Raya','metro',['BHI','BKP','CKR']],
 ['CL.BGR','Bogor','Bogor','metro',[]],
 ['CL.TS','South Tangerang','Tangerang Selatan','metro',[]],
 ['CL.DPK','Depok','Depok','metro',[]],
 ['CL.JBS','West & South Jakarta','Jakarta Barat dan Jakarta Selatan','metro',[]],
 ['CL.JTB','East Jakarta & Bekasi','Jakarta Timur dan Bekasi','metro',[]],
 ['C.SBY','Surabaya cluster','Kota Surabaya, Jawa Timur','surabaya',['SGB','SKL']]
]){
 const sites=members.flatMap(member=>CENTER_LOCATIONS.find(l=>l.code===member).sites);
 CENTER_LOCATIONS.push({code,name,area,region,cluster:true,shared:true,sites,locationNote:area+' · Cluster coverage'});
}
const MAP_REGIONS={medan:{name:'Medan',point:[98.680,3.594],island:'sumatra'},semarang:{name:'Semarang',point:[110.420,-6.985],island:'java'},metro:{name:'Jabodetabek',point:[106.82,-6.22],island:'java'},bandung:{name:'Bandung',point:[107.61,-6.91],island:'java'},yogya:{name:'Yogyakarta',point:[110.37,-7.79],island:'java'},surabaya:{name:'Surabaya',point:[112.74,-7.27],island:'java'},bali:{name:'Bali - Kuta',point:[115.17,-8.72],island:'bali'},makassar:{name:'Makassar - MKS',point:MAP_ANCHORS.MKS,island:'sulawesi'},sidoarjo:{name:'Sidoarjo - SDJ',point:MAP_ANCHORS.SDJ,island:'java'}};
let mapRegion='islands',mapZoom=1,mapFocus=null,mapTab='summary',mapPair='leads',mapWeekPage=0,mapAdDetails=[],mapModels=[],mapPreviewId=null;
let bandungDistrict='BDS';
let mapTableState={delivery:DEFAULT_ADSET_DELIVERY,metric:'cpr',order:'best',expanded:new Set()};
const MapPerformance=(()=>{
 function classify(s,items,thresholds={cpr:config.target,cpl:config.cplTarget,cpb:300000}){
  if(!items.length)return {tone:'unknown',label:'No data in selection',reason:'No matching rows. This does not mean the center is inactive.'};
  const latest=new Map();for(const r of items){const id=Rules.identity(r),p=latest.get(id);if(!p||r.day>p.day)latest.set(id,{day:r.day,states:new Set([r.status])});else if(r.day===p.day)p.states.add(r.status);}
  const states=[...latest.values()].map(v=>v.states.size===1?[...v.states][0]:'unknown');
  if(states.every(s=>s==='inactive'))return {tone:'off',label:'Ads inactive',reason:'All ads have inactive as their latest recorded status in this period.'};
  if(!states.includes('active'))return {tone:'unknown',label:'Delivery unverified',reason:'Latest delivery status is unknown or conflicting.'};
  if(s.spend<config.minSpend)return {tone:'unknown',label:'Learning',reason:'Spend below '+money(config.minSpend)+'.'};
  const values={};for(const k of ['cpr','cpl','cpb','leadRate','bookingRate']){const r=MetricScorecards.read(s,k);if(r.partial)return {tone:'unknown',label:'Check data',reason:'Outcome reports are incomplete.'};values[k]=r.value;}
  if(s.mixed)return {tone:'unknown',label:'Mixed contexts',reason:'Choose a single brand and Results context.'};
  if(!thresholds||Object.values(thresholds).some(v=>!Number.isFinite(v)||v<=0))return {tone:'unknown',label:'Target not set',reason:'Set brand targets before judging performance.'};
  if(s.results===0)return {tone:'bad',label:'Needs attention',reason:'Spend recorded with 0 Results.'};
  if(s.results<config.minResults)return {tone:'unknown',label:'Learning',reason:'Fewer than '+config.minResults+' Results.'};
  if(s.leads===0&&s.leadRows===s.rows||s.booking===0&&s.bookingRows===s.rows&&s.spend>=thresholds.cpb)return {tone:'bad',label:'Needs attention',reason:'No Leads or Booking after sufficient spend.'};
  if(values.cpr>thresholds.cpr*1.2||values.cpl>thresholds.cpl*1.2||values.cpb>thresholds.cpb*4/3||values.leadRate!==null&&values.leadRate<60)return {tone:'bad',label:'Needs attention',reason:'Cost exceeds the review boundary or Results → Leads is below 60%.'};
  const bookingTone=CostTargets.bookingRateTier(values.bookingRate);
  if(bookingTone==='bad')return {tone:'bad',label:'Needs attention',reason:'Leads → Booking '+percent(values.bookingRate)+' is below 15%.'};
  if(bookingTone==='warning')return {tone:'watch',label:'Watch closely',reason:'Leads → Booking '+percent(values.bookingRate)+' is below 20%.'};
  if(values.cpr>=thresholds.cpr*.9||values.cpl>=thresholds.cpl*.9||values.cpb>=thresholds.cpb*.9||values.leadRate!==null&&values.leadRate<80)return {tone:'watch',label:'Watch closely',reason:'Costs approach/exceed target or Results → Leads is below 80%.'};
  if(Object.values(values).some(v=>v===null))return {tone:'unknown',label:'Learning',reason:'Not enough outcomes to assess all main metrics.'};
  return {tone:'good',label:'On track',reason:'Costs below 90% of target, Results → Leads ≥80% and Leads → Booking ≥20%.'};
 }
 return {classify};
})();
function mapCatalog(){
 const known=new Set(CENTER_LOCATIONS.flatMap(l=>l.codes||[l.code]));
 const extra=[...new Set([...rows.map(r=>r.center),...assignedCenters()])].filter(c=>!known.has(c));
 return [...CENTER_LOCATIONS,...extra.map(code=>({code,name:labels[code]||code,region:'unmapped',sites:[]}))];
}
function mapLocationVisible(loc,items){
 const codes=loc.codes||[loc.code],chosen=$('centerFilter').value;
 if(chosen!=='ALL'&&!codes.includes(chosen))return false;
 const preheat=codes.includes('C.IN');
 if(workView==='preheat'&&!preheat||workView==='centers'&&preheat)return false;
 // Selected rows already enforce brand, ownership (including Third), dates and every filter.
 // Keep assigned sites with no data only in the broad center view; never leak other accounts.
 const narrowed=['accountFilter','campaignFilter','roleFilter','messageFilter'].some(id=>$(id).value!=='ALL')||$('searchFilter').value.trim();
 if(narrowed||preheat)return items.length>0;
 return true;
}
function mapCenterMatches(model,row){
 return (model.brand==='ALL'||row.brand===model.brand)&&model.codes.includes(row.center);
}
function mapCenterModel(loc,brand,items,alertSets){
  const codes=loc.codes||[loc.code],s=summaryAggregate(items);
  let thresholds={cpr:config.target,cpl:config.cplTarget,cpb:300000};
  if(brand==='SLSA'){const scope=JSON.parse(ScorecardTargets.scopeKey());scope[2]=loc.code;const days=[...s.days];thresholds=Object.fromEntries(['cpr','cpl','cpb'].map(k=>[k,ScorecardTargets.target(days,k,brand,JSON.stringify(scope))]));}
  const state=MapPerformance.classify(s,items,thresholds);
  const alerts=alertSets.filter(a=>a.items[0]&&mapCenterMatches({codes,brand},a.items[0]));
  return {...loc,codes,brand,id:brand+'|'+loc.code,items,s,...state,alerts};
}
function buildMapModels(){
 const brands=$('brandFilter').value==='ALL'?['English','SLSA']:[$('brandFilter').value];
 const centers=brandCenterSets(scopedRows);
 return mapCatalog().flatMap(loc=>brands.map(brand=>{
  if(loc.brand && loc.brand!==brand)return null;
  const codes=loc.codes||[loc.code];
  if(!codes.some(code=>centers[brand].has(code)))return null;
  const items=selected.filter(r=>mapCenterMatches({codes,brand},r));
  return mapLocationVisible(loc,items)?mapCenterModel(loc,brand,items,priorityData.sets):null;
 })).filter(Boolean);
}
function mapBuilding(x,y,scale=1){return `<g transform="translate(${x} ${y}) scale(${scale})" class="map-building"><ellipse cx="0" cy="18" rx="29" ry="10" fill="#193e3630"/><path d="M-24-17L0-30 24-17 0-4Z" fill="#f5ecd0"/><path d="M-24-17L0-4V25L-24 11Z" fill="#faf9e9"/><path d="M0-4L24-17V11L0 25Z" fill="#bec8ae"/><path d="M-27-22L0-38 27-22 0-7Z" fill="#e5eea0" stroke="#617d67"/><path d="M-27-22L0-7V-1L-27-16Z" fill="#b2c77b"/><path d="M0-7L27-22V-16L0-1Z" fill="#8ea768"/><path d="M-18-9L-10-5V4L-18 0ZM-7-3L-2 0V9L-7 6Z" fill="#81b8c0"/><path d="M8 3L16-2V16L8 20Z" fill="#426e61"/><path d="M-22 7L-2 18V24L-22 13Z" fill="currentColor"/></g>`;}
function mapBadge(m,position=''){return `<button style="${position}" class="map-center-badge ${position?'geo-center-pin':''} tone-${m.tone}" data-map-center="${esc(m.id)}" aria-label="${esc(m.name+' · '+m.brand+' · '+m.label)}" aria-haspopup="dialog"><span class="map-block" aria-hidden="true"><svg viewBox="0 0 60 70">${mapBuilding(30,42,.7)}</svg></span><span class="map-badge-text"><strong>${esc(m.code)}</strong><small>${esc(m.name)}</small>${$('brandFilter').value==='ALL'?`<small>${m.brand==='English'?'English':'SLSA'}</small>`:''}</span><span class="map-signal" aria-hidden="true"></span>${m.alerts.length?`<b class="map-alert-count" title="Ad set alerts · last 7 days">! ${m.alerts.length}</b>`:''}</button>`;}
function geographicIslandsScene(mapped,regions){
 const islands=[...new Set(regions.map(([,r])=>r.island))];
 const frame=islands.includes('sumatra')?'archipelago':'islands';
 const entries=regions.map(([id,r])=>{const ms=mapped.filter(m=>m.region===id);return {id,...r,ms,alerts:ms.reduce((n,m)=>n+m.alerts.length,0),tone:['bad','watch','good','unknown','off'].find(t=>ms.some(m=>m.tone===t)),anchor:MapGeography.project(r.point,frame)};});
 const placed=MapGeography.layout(entries,'islands');
 return MapGeography.islandsTerrain(islands,frame)+MapGeography.connectors(placed,'islands')+placed.map(r=>`<button class="geo-region-pin tone-${r.tone}" style="left:${r.x/11}%;top:${r.y/5.8}%;width:${r.w/11}%;height:${r.h/5.8}%;" data-map-region="${r.id}" aria-label="Explore ${esc(r.name)}"><span class="geo-building" aria-hidden="true"><svg viewBox="0 0 60 70">${mapBuilding(30,42,.7)}</svg></span><span><strong>${esc(r.name)}</strong><small>${r.ms.length} ${r.ms.some(m=>m.cluster)?(r.ms.length===1?'report':'reports'):(r.ms.length===1?'center':'centers')}${r.alerts?' / '+r.alerts+' alerts':''}</small></span></button>`).join('');
}
function offMapReports(models){
 const sections=[['Canvas audiences',models.filter(m=>m.code==='C.IN')],['Unmapped locations',models.filter(m=>m.code!=='C.IN')]];
 return sections.filter(([,items])=>items.length).map(([title,items])=>`<details class="map-unmapped"><summary>${title} · ${items.length}</summary><div>${items.map(m=>`<button class="tone-${m.tone}" data-map-center="${esc(m.id)}">${esc(m.code)} · ${esc(m.label)}</button>`).join('')}</div></details>`).join('');
}
function renderCenterMap(recompute=true){
 if(recompute)mapModels=buildMapModels();const mapped=mapModels.filter(m=>m.region!=='unmapped'),unmapped=mapModels.filter(m=>m.region==='unmapped');
 const regions=Object.entries(MAP_REGIONS).filter(([id])=>mapped.some(m=>m.region===id));
 if(mapRegion!=='islands'&&!regions.some(([id])=>id===mapRegion))mapRegion='islands';
 const allCenters=scope==='ALL'&&workView==='centers';
 const national=allCenters&&mapRegion==='islands';
 const islandGroups=national?NationalMap.groups(mapped,regions):[];
 const shown=mapRegion==='islands'?mapped:mapped.filter(m=>m.region===mapRegion);
 const districts=mapRegion==='bandung'?[...new Set(shown.map(m=>m.code))]:[];
 const district=districts.includes(bandungDistrict)?bandungDistrict:districts[0];
 const districtNav=districts.length>1?`<div class="scope-switch bandung-districts" role="group" aria-label="Bandung branches">${districts.map(code=>`<button type="button" data-bandung-district="${esc(code)}" aria-pressed="${district===code}" class="${district===code?'selected':''}">${code==='BDS'?'Setiabudi':'Merdeka'}</button>`).join('')}</div>`:'';
 const atlas=mapRegion==='bandung'&&district==='BDS'?'setiabudi':mapRegion;
 const content=national?NationalMap.scene(islandGroups):!mapped.length?empty('No mapped centers in this selection','Canvas audiences and unconfirmed locations are listed below.'):mapRegion==='islands'?geographicIslandsScene(mapped,regions):mapRegion==='metro'?'':LOCAL_AREAS[atlas]?localAreaScene(shown,atlas):`<div class="map-local-land"></div><div class="map-local-caption">${esc(MAP_REGIONS[mapRegion].name)}</div><div class="map-local-grid">${shown.map(m=>mapBadge(m)).join('')}</div>`;
 return `<div class="map-navigation"><div class="scope-switch"><button data-map-region="islands" class="${mapRegion==='islands'?'selected':''}">${allCenters?'Indonesia':'Islands'}</button>${regions.some(([id])=>id==='metro')?`<button data-map-region="metro" class="${mapRegion==='metro'?'selected':''}">Jabodetabek</button>`:''}${regions.some(([id])=>id==='makassar')?`<button data-map-region="makassar" class="${mapRegion==='makassar'?'selected':''}">Makassar</button>`:''}</div>${districtNav}<div class="map-zoom"><button data-map-zoom="out" aria-label="Zoom out" ${mapZoom<=1?'disabled':''}>−</button><span>${Math.round(mapZoom*100)}%</span><button data-map-zoom="in" aria-label="Zoom in" ${mapZoom>=1.8?'disabled':''}>+</button><button data-map-zoom="reset">${mapRegion==='metro'?'Fit all':'Reset'}</button></div></div><div class="map-viewport" tabindex="0" aria-label="Map viewport; use zoom buttons and scroll to explore"><div class="map-scene ${national?'national-scene':!mapped.length?'empty-map-scene':mapRegion==='islands'?'islands-scene':mapRegion==='metro'?'metro-scene':'local-scene'}" style="width:${mapZoom*100}%;--map-zoom:${mapZoom}">${content}</div></div>${national?NationalMap.cityList(islandGroups,mapped):''}${national&&!mapped.length?empty('No mapped centers in this selection','Change the filters to see center performance.'):''}<div id="mapHover" class="map-hover" role="status" hidden></div><div class="map-footer"><div class="map-legend"><span class="good">On track</span><span class="watch">Watch</span><span class="bad">Needs attention</span><span class="off">Inactive / building</span><span class="unknown">No score / outside filters</span></div><small>${LOCAL_AREAS[mapRegion]?'North up &middot; branch locations':'North up &middot; area-level pins'} &middot; <a href="${national?'https://www.naturalearthdata.com/':'https://www.geoboundaries.org/api/current/gbOpen/IDN/ADM2/'}" target="_blank" rel="noopener">Map sources</a></small></div>${offMapReports(unmapped)}<details class="map-method"><summary>Map status rules</summary><p>Colors use the selected period and latest recorded ad delivery, not live Meta status. English costs use Analysis Settings; green requires all costs below 90% of target, Results → Leads ≥80%, sufficient spend and Results. Yellow: costs approach target or conversion <80%. Red: CPR/CPL >120% of target, CPB >133% of target, conversion <60%, or confirmed zero outcomes after sufficient spend. ${CostTargets.bookingRateGuide}. Missing reports, unknown delivery, mixed Results and small samples are unscored. SLSA needs its own center-scoped monthly targets. Alert counts use the separate seven-day action window; a green center can still contain an ad needing review.</p><p>Locations follow supplied addresses. Cluster metrics use the cluster ad sets only. Named member branches are shown under Location. An area-level pin represents a city or district. Other unverified codes remain in Unmapped locations, never assigned to a guessed address. Visible locations follow the selected PIC, center and work filters. Specific account, campaign, search and key-message filters show only matching locations. Third-account ownership stays restricted to the assigned ad set. Landmark distances are approximate straight-line distances from the branch. Pins represent approximate areas; label connectors retain their geographic anchor. Gray means confirmed inactive or under construction, not missing data.</p><p>Administrative boundaries: BPS / WFP / OCHA via geoBoundaries, CC BY 3.0 IGO (2020 boundaries, simplified for display). Island outlines: Natural Earth, public domain. Pin anchors are approximate interpretations of the supplied addresses; geographic shapes are not a street-navigation service.</p></details>`;
}
function mapAlertContent(sets){
 const first=sets[0];
 if(!first)return '<div class="map-alert-clear"><span aria-hidden="true">✓</span> No active ad set alerts · Last 7 days</div>';
 const reason=a=>a.issues.find(issue=>issue.severity===a.severity)?.text||a.issues[0].text;
 return `<div class="map-alert-strip">
   <div class="map-alert-label"><span aria-hidden="true">!</span><div><strong>Ad set alerts <b>${sets.length}</b></strong><small>Last 7 days</small></div></div>
   <button class="map-alert-preview" data-priority-set="0" title="Review ad set"><strong>${esc(first.name)} ↗</strong><small>${esc(first.center)} · ${esc(first.account)} · ${esc(reason(first))}</small></button>
   <button class="map-alert-toggle" data-map-alerts aria-controls="mapAlertTray" aria-expanded="${mapAlertsOpen}">${mapAlertsOpen?'Hide list':'View all'} <span aria-hidden="true">⌄</span></button>
 </div><div class="map-alert-tray" id="mapAlertTray" ${mapAlertsOpen?'':'hidden'}>${sets.map((a,i)=>`<button data-priority-set="${i}"><b>${esc(a.center)}</b><span><strong>${esc(a.name)}</strong><small>${esc(a.account)} · ${esc(reason(a))}</small></span><span aria-hidden="true">↗</span></button>`).join('')}</div>`;
}
let mapAlertsOpen=false;
function leaveCenterMap(){
 MetroMap.mount(null);
 const slot=$('overviewMapSlot'),panel=slot?.querySelector('.filter-panel');
 if(panel)slot.after(panel);
 if(slot)slot.replaceChildren();
 mapAlertsOpen=false;
}
function refreshCenterMap(recompute=true){
 const slot=$('overviewMapSlot');
 if(!slot)return;
 if(!$('mapFilterDock')){
   const panel=document.querySelector('.filter-panel');
   slot.innerHTML=`<section class="center-world" aria-label="Center performance map">
     <div class="map-heading"><div><span class="eyebrow">THE SPARKS NETWORK</span><h2>Your centers, at a glance.</h2><p id="mapScopeLine"></p></div>
     <button class="button map-filter-trigger" data-map-filters aria-controls="mapFilterDock" aria-expanded="true"><span class="map-filter-icon" aria-hidden="true"></span> Filters</button></div>
     <div id="mapFilterDock"></div><div id="mapAlertHub"></div><div id="mapCanvas"></div></section>`;
   $('mapFilterDock').append(panel);
 }
 const brand=$('brandFilter');
 const context=[$('centerFilter').selectedOptions[0]?.textContent];
 if(workView==='preheat')context.push('Canvas');
 for(const id of ['accountFilter','campaignFilter']){
   const field=$(id);
   if(field.value!=='ALL')context.push(field.selectedOptions[0]?.textContent);
 }
 $('mapScopeLine').textContent=[brand.selectedOptions[0]?.textContent,scopeLabel(),...context,dateRangeText(),brand.value==='SLSA'?'Temporary shared locations':''].filter(Boolean).join(' · ');
 if(!priorityData.sets.length)mapAlertsOpen=false;
 $('mapAlertHub').innerHTML=mapAlertContent(priorityData.sets);
 $('mapCanvas').innerHTML=renderCenterMap(recompute);
 MetroMap.mount($('mapCanvas').querySelector('.metro-scene'),mapModels.filter(m=>m.region==='metro'&&MAP_ANCHORS[m.code]));
}
function mapSummary(m){
 const cards=SCORECARD_METRICS.map(([key,label])=>{
  const reading=MetricScorecards.read(m.s,key);
  const tone=m.brand!=='English'&&key.startsWith('cp')?'neutral':MetricScorecards.tone(m.s,key);
  const status={good:'Within target',warning:'Warning',review:'Review',bad:'Outside target',neutral:'Unscored'}[tone];
  const target=key==='bookingRate'?CostTargets.bookingRateGuide:scorecardTarget(key);
  return `<div class="map-metric-${tone}" title="${esc(status+' · '+target)}"><span>${label}</span><b>${scorecardFormat(reading.value,key)}${reading.partial?'*':''}</b></div>`;
 });
 return `<div class="map-metrics">${cards.join('')}</div>${m.s.leadRows<m.s.rows||m.s.bookingRows<m.s.rows?'<p class="mini-note">* Incomplete outcome reports; values use available matched records.</p>':''}`;
}

function scopedMapTable(){
 const saved={selected,base,creatives,adsetDetails,adsetMetric,adsetOrder,adsetDelivery,expanded:[...expandedAdsets]};
 try{selected=mapFocus.items;base=base.filter(r=>mapCenterMatches(mapFocus,r));creatives=creatives.filter(g=>mapCenterMatches(mapFocus,g));adsetMetric=mapTableState.metric;adsetOrder=mapTableState.order;adsetDelivery=mapTableState.delivery;expandedAdsets.clear();mapTableState.expanded.forEach(k=>expandedAdsets.add(k));const html=renderAdsetPerformance();mapAdDetails=adsetDetails.map(g=>({...g,id:g.id.replace('adset_ad_','map_ad_')}));return html.replaceAll('adset_ad_','map_ad_').replace(/(id|for)="(adsetDelivery|adsetMetric|adsetOrder)"/g,'$1="map_$2"');}
 finally{selected=saved.selected;base=saved.base;creatives=saved.creatives;adsetDetails=saved.adsetDetails;adsetMetric=saved.adsetMetric;adsetOrder=saved.adsetOrder;adsetDelivery=saved.adsetDelivery;expandedAdsets.clear();saved.expanded.forEach(k=>expandedAdsets.add(k));}
}

const LOCAL_AREAS={
 medan:{image:'__CITY_MAP_medan__',name:'Medan',province:'North Sumatra',pins:{MDN:[50,50]},scale:7.259},
 semarang:{image:'__CITY_MAP_semarang__',name:'Semarang',province:'Central Java',pins:{SMG:[50,50]},scale:4.525},
 makassar:{
  image:'__CITY_MAP_makassar__',name:'Makassar',province:'South Sulawesi',
  pins:{MKS:[66.1723,54.1870,...MAP_ANCHORS.MKS]},scale:11.5634,
  landmarks:`__MAKASSAR_LANDMARKS__`
 },
 sidoarjo:{
  image:'__CITY_MAP_sidoarjo__',name:'Sidoarjo',province:'East Java',
  pins:{SDJ:[36.0462,29.9255,...MAP_ANCHORS.SDJ]},scale:9.6376,
  landmarks:`__SIDOARJO_LANDMARKS__`
 },
 setiabudi:{
  image:'__CITY_MAP_setiabudi__',name:'Bandung Setiabudi',province:'West Java',
  pins:{BDS:[41.0556,53.3372,107.597383,-6.8784639]},scale:6.11,
  landmarks:`__SETIABUDI_LANDMARKS__`
 },
 "bandung": {
  "image": "__CITY_MAP_bandung__",
  "pins": {
   "BDG": [
    54.792,
    66.286,
    107.6299536,
    -6.9152223
   ]
  },
  "scale": 11.04,
  "name": "Bandung",
  "province": "West Java"
 },
 "yogya": {
  "image": "__CITY_MAP_yogya__",
  "pins": {
   "YOG": [
    55.833,
    50.714,
    110.3842641,
    -7.7771347
   ]
  },
  "scale": 11.62,
  "name": "Yogyakarta",
  "province": "Special Region of Yogyakarta"
 },
 "surabaya": {
  "image": "__CITY_MAP_surabaya__",
  "pins": {
   "SGB": [
    27.708,
    30.0,
    112.7470829,
    -7.2764062
   ],
   "SKL": [
    76.458,
    74.429,
    112.7753608,
    -7.2888129
   ]
  },
  "scale": 7.81,
  "name": "Surabaya",
  "province": "East Java"
 },
 "bali": {
  "image": "__CITY_MAP_bali__",
  "pins": {
   "BLI": [
    67.292,
    56.143,
    115.1841,
    -8.7091989
   ]
  },
  "scale": 11.08,
  "name": "Kuta",
  "province": "Bali"
 }
};
function localAreaScene(models,region,interactive=true){
 const area=LOCAL_AREAS[region];
 const pinGroups=Object.entries(area.pins).map(([code,[x,y]])=>{
  const branches=models.filter(model=>model.code===code);
  if(!branches.length)return '';
  const cards=area.landmarks?branches.map(m=>landmarkCenterCard(m,interactive)).join(''):branches.map(m=>`<button class="atlas-card tone-${m.tone}" data-map-center="${esc(m.id)}" aria-haspopup="dialog" aria-label="${esc(m.name+' · '+m.brand+' · '+m.label)}">
   <span class="atlas-card-title"><i></i>${esc(m.name)} <small>${esc(code)}</small></span>
   <span>${esc(area.pins[code].length===2?'Area-level pin':m.sites[0]?.[1].split(',')[0]||'City area')}</span>
   ${$('brandFilter').value==='ALL'?`<small>${esc(m.brand)}</small>`:''}
   ${m.alerts.length?`<small class="atlas-alert">${m.alerts.length} ad set alerts</small>`:''}
  </button>`).join('');
  return `<div class="atlas-anchor" style="left:${x}%;top:${y}%"><span class="atlas-site" aria-hidden="true"><svg viewBox="0 0 66 75">${mapBuilding(33,48,.94)}</svg></span><div class="atlas-cards">${cards}</div></div>`;
 }).join('');
 const areaReports=models.filter(m=>!area.pins[m.code]).map(m=>`<button class="atlas-card tone-${m.tone}" data-map-center="${esc(m.id)}" aria-haspopup="dialog"><span class="atlas-card-title"><i></i>${esc(m.code)} · ${m.cluster?'Cluster':'City area'}</span>${$('brandFilter').value==='ALL'?`<small>${esc(m.brand)}</small>`:''}</button>`).join('');
 return `<img class="atlas-terrain" src="${area.image}" alt="" draggable="false">
 ${area.landmarks||''}<div class="atlas-heading"><small>${esc(area.province)}</small><strong>${esc(area.name)}</strong></div>
 <div class="atlas-north" aria-label="North up">N<span>▲</span></div>${pinGroups}${areaReports?`<div class="atlas-area-reports">${areaReports}</div>`:''}
 <div class="atlas-scale" style="width:${area.scale}%">500 m</div>
 <div class="atlas-credit"><a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></div>`;
}

function focusCityViewport(viewport=document.querySelector('.map-viewport')){
 const pins=viewport?.querySelectorAll('.atlas-anchor');
 if(!pins?.length || viewport.scrollWidth<=viewport.clientWidth)return;
 const branch=pins[0].querySelector('.setiabudi-card');
 if(branch){
  const anchor=pins[0],cards=branch.parentElement,site=anchor.querySelector('.atlas-site');
  const left=anchor.offsetLeft+site.offsetLeft,right=anchor.offsetLeft+cards.offsetLeft+branch.offsetWidth;
  viewport.scrollLeft=(left+right-viewport.clientWidth)/2;
  return;
 }
 const positions=Array.from(pins,p=>p.offsetLeft);
 viewport.scrollLeft=(Math.min(...positions)+Math.max(...positions)-viewport.clientWidth)/2;
}
function landmarkCenterCard(m,interactive){
 const tag=interactive?'button':'div';
 const action=interactive?` type="button" data-map-center="${esc(m.id)}" aria-haspopup="dialog"`:'';
 const alerts=m.alerts.length;
 return `<${tag}${action} class="setiabudi-card tone-${m.tone}">
   <span class="setiabudi-brand">${m.brand==='SLSA'?'SLSA':'Sparks English'} · ${esc(m.code)}</span>
   <strong>${esc(m.name)}</strong>
   <span class="setiabudi-status"><i aria-hidden="true"></i>${esc(m.label)}${alerts?`<b>${alerts} ${alerts===1?'alert':'alerts'}</b>`:''}</span>
 </${tag}>`;
}
function branchMapQuery(m,address){
 const pin=LOCAL_AREAS[m.atlas||m.region]?.pins[m.code];
 return pin?.length===4&&!m.cluster ? pin[3]+','+pin[2] : address+', Indonesia';
}
function googleMapsUrl(query){
 return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);
}
function centerStreetMap(m,siteIndex=0,search=''){
 const site=m.sites[siteIndex],area=m.area;
 const name=site?.[0]||area||m.name;
 const query=site?branchMapQuery(m,site[1]):search||(m.cluster&&MAP_ANCHORS[m.code]?MAP_ANCHORS[m.code].slice().reverse().join(','):area?area+', Indonesia':'Indonesia');
 const zoom=site||search?16:area?12:5;
 const caption=site?site[1]:search?'Search result · branch address unconfirmed':m.locationNote||'Indonesia overview · branch address unconfirmed';
 const picker=m.sites.length>1?`<label class="location-picker">Branch<select data-location-site>${m.sites.map(([label],i)=>`<option value="${i}" ${i===siteIndex?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`:'';
 const lookup=!site?`<form class="location-lookup" data-location-lookup><label>Search the map<input name="place" type="search" required value="${esc(search)}" placeholder="Street address or landmark"></label><button class="button secondary" type="submit">Search</button></form>`:'';
 return `<section class="center-location-view">${picker}
  <div class="center-location-heading"><div><h3>${esc(name)}</h3><p>${esc(caption)}</p>${site&&m.brand==='SLSA'?'<small>Temporary shared Sparks English address</small>':''}</div>
  <a class="button secondary" href="${esc(googleMapsUrl(query))}" target="_blank" rel="noopener">Open Google Maps ↗</a></div>${lookup}
  <iframe title="Google Maps · ${esc(name)}" src="https://maps.google.com/maps?q=${encodeURIComponent(query)}&amp;z=${zoom}&amp;output=embed" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></section>`;
}
document.addEventListener('change',event=>{
 if(event.target.matches('#mapDetailBody [data-location-site]')){
  $('mapDetailBody').innerHTML=centerStreetMap(mapFocus,Number(event.target.value));
  $('mapDetailBody').querySelector('[data-location-site]').focus({preventScroll:true});
 }
});
document.addEventListener('submit',event=>{
 if(!event.target.matches('#mapDetailBody [data-location-lookup]'))return;
 event.preventDefault();
 const query=event.target.elements.place.value.trim();
 if(query){
  $('mapDetailBody').innerHTML=centerStreetMap(mapFocus,0,query);
  $('mapDetailBody').querySelector('[name="place"]').focus({preventScroll:true});
 }
});

function renderMapDetailBody(){
 const m=mapFocus;if(!m)return '';
 if(mapTab==='review')return meetingReviewTable(m);
 if(mapTab==='location')return centerStreetMap(m);
 if(mapTab==='sets')return scopedMapTable();
 if(mapTab==='weekly'){
  const all=MetricScorecards.build(m.items,$('startFilter').value,$('endFilter').value,latestSourceDay()),end=all.length-mapWeekPage*4,weeks=all.slice(Math.max(0,end-4),end);
  return `<div class="map-week-controls"><div class="scope-switch">${Object.entries(SCORECARD_PAIRS).map(([id,p])=>`<button data-map-pair="${id}" class="${mapPair===id?'selected':''}">${p.label}</button>`).join('')}<button data-map-pair="spend" class="${mapPair==='spend'?'selected':''}">Spend</button></div><button class="text-button" data-map-weeks="older" ${end<=4?'disabled':''}>← Earlier</button><button class="text-button" data-map-weeks="newer" ${mapWeekPage===0?'disabled':''}>Later →</button></div>${weeks.length?`<div class="sc-grid">${(mapPair==='spend'?['spend','results']:SCORECARD_PAIRS[mapPair].keys).map(k=>scorecardTable(weeks,k,false,m.brand==='English')).join('')}</div>`:empty('No weekly data','Adjust the global date range or filters.')}<p class="mini-note">Week Num from Raw Data · WoW uses matching weekdays. * Incomplete reports. Operational colors use dashboard thresholds; no brand-wide monthly target is applied to an individual center.</p>`;
 }
 return `${m.code!=='C.IN'?'<button class="button secondary center-location-open" data-map-tab="location">View location ↗</button>':''}${mapSummary(m)}<div class="map-detail-columns"><section><h3>Locations ${m.brand==='SLSA'?'<small>Temporary shared addresses</small>':''}</h3>${m.shared?'<p class="mini-note">Shared report. These outcomes cannot be attributed to individual branches.</p>':''}${m.sites.length?m.sites.map(([name,address])=>`<article class="map-address"><b>${esc(name)}</b><p>${esc(address)}</p><a href="${esc(googleMapsUrl(branchMapQuery(m,address)))}" target="_blank" rel="noopener">Open address ↗</a></article>`).join(''):`<p>${esc(m.locationNote||'Address not mapped yet.')}</p>`}</section><section><h3>Ad set alerts <small>Last 7 days</small></h3>${m.alerts.length?m.alerts.map(a=>`<button class="map-detail-alert" data-map-review="${esc(adsetIdentity(a.items[0]))}"><b>${esc(a.adset)}</b><span>${esc(a.issues[0]?.text)}</span><small>${esc(a.start)} – ${esc(a.end)}</small></button>`).join(''):'<p>No ad set alerts in this selection.</p>'}</section></div>`;
}
function refreshMapDetail(){
 const dialog=$('centerMapDialog');
 if(!dialog)return;
 $('mapDetailBody').innerHTML=renderMapDetailBody();
 for(const button of dialog.querySelectorAll('nav [data-map-tab]')){
  const active=button.dataset.mapTab===mapTab;
  button.classList.toggle('selected',active);
  button.setAttribute('aria-pressed',String(active));
 }
}
function drawCenterDialog(dialog){
 const m=mapFocus,meeting=dialog.dataset.origin==='meeting';
 const brands={English:'Sparks English',SLSA:'SLSA',ALL:'All brands'};
 const reviewCount=creatives.filter(g=>mapCenterMatches(m,g)&&needsReview(g)).length;
 const tabs=[['summary','Summary'],...(m.code!=='C.IN'?[['location','Location']]:[]),
  ['review','Ads to review ('+reviewCount+')'],['weekly','Weekly scorecards'],['sets','Ad sets & ads']];
 dialog.innerHTML=`<header class="map-detail-header"><div><span class="eyebrow">${esc(brands[m.brand]||m.brand)} · ${esc(m.code)}</span>
  <h2 id="mapDetailTitle">${esc(m.name)}</h2><p>${esc(dateRangeText())} · <b class="map-state tone-${m.tone}">${esc(m.label)}</b></p><small>${esc(m.reason)}</small></div>
  ${meeting?'':'<button type="button" class="icon-button" data-map-close aria-label="Close center detail">×</button>'}</header>
  <nav class="map-detail-tabs scope-switch${meeting?' meeting-center-tabs':''}" aria-label="Center detail">
  ${tabs.map(([key,label])=>`<button type="button" data-map-tab="${key}" aria-pressed="${mapTab===key}" class="${mapTab===key?'selected':''}">${label}</button>`).join('')}
  ${meeting?'<button type="button" class="meeting-center-back" data-map-close>← Back to briefing</button>':''}</nav>
  <div id="mapDetailBody">${renderMapDetailBody()}</div>`;
}
function openCenterDialog(model,meetingTrigger=null){
 mapFocus=model;mapTab='summary';mapWeekPage=0;mapAdDetails=[];
 mapTableState={delivery:DEFAULT_ADSET_DELIVERY,metric:'cpr',order:'best',expanded:new Set()};
 const dialog=$('centerMapDialog');
 dialog.dataset.origin=meetingTrigger?'meeting':'map';
 dialog.dataset.costKey=meetingTrigger?.closest('[data-cost-key]')?.dataset.costKey||'';
 drawCenterDialog(dialog);
 dialog.showModal();dialog.scrollTop=0;
 if($('mapHover'))$('mapHover').hidden=true;
}
function openMapCenter(id){
 const model=mapModels.find(m=>m.id===id);
 if(model)openCenterDialog(model);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.nationalIsland){
  NationalMap.toggle(b.dataset.nationalIsland);
  refreshCenterMap(false);
  const list=$('nationalCityList');
  (list?.querySelector('button')||$('mapCanvas').querySelector('[data-national-island="'+b.dataset.nationalIsland+'"]'))?.focus({preventScroll:true});
  return;
 }
 if(b.dataset.bandungDistrict){bandungDistrict=b.dataset.bandungDistrict;mapZoom=1;refreshCenterMap(false);focusCityViewport();document.querySelector('.bandung-districts .selected')?.focus({preventScroll:true});return;}
 if(b.dataset.mapRegion){mapRegion=b.dataset.mapRegion;mapZoom=1;refreshCenterMap(false);focusCityViewport();return;}
 if(b.dataset.mapZoom){
  const v=b.closest('#mapCanvas').querySelector('.map-viewport');
  const x=(v.scrollLeft+v.clientWidth/2)/v.scrollWidth,y=(v.scrollTop+v.clientHeight/2)/v.scrollHeight;
  mapZoom=b.dataset.mapZoom==='reset'?1:Math.max(1,Math.min(1.8,mapZoom+(b.dataset.mapZoom==='in'?.2:-.2)));
  refreshCenterMap(false);
  if(mapRegion==='metro'){
   const next=$('mapCanvas').querySelector('.map-viewport');
   next.scrollLeft=x*next.scrollWidth-next.clientWidth/2;next.scrollTop=y*next.scrollHeight-next.clientHeight/2;
   $('mapCanvas').querySelector('[data-map-zoom="'+b.dataset.mapZoom+'"]:not(:disabled)')?.focus({preventScroll:true});
  }else focusCityViewport();
  return;
 }
 if(b.dataset.mapCenter){b.classList.add('map-selected');openMapCenter(b.dataset.mapCenter);return;}
 if(b.hasAttribute('data-map-close')){$('centerMapDialog').close();return;}
 if(b.hasAttribute('data-map-filters')){
   const dock=$('mapFilterDock');dock.hidden=!dock.hidden;
   b.setAttribute('aria-expanded',String(!dock.hidden));
   if(dock.hidden)setDateRangeOpen(false);
   return;
 }
 if(b.hasAttribute('data-map-alerts')){
   mapAlertsOpen=!mapAlertsOpen;
   $('mapAlertHub').innerHTML=mapAlertContent(priorityData.sets);
   $('mapAlertHub').querySelector('[data-map-alerts]').focus({preventScroll:true});
   return;
 }
 if(b.dataset.mapTab){mapTab=b.dataset.mapTab;refreshMapDetail();return;}
 if(b.dataset.mapPair){mapPair=b.dataset.mapPair;refreshMapDetail();return;}
 if(b.dataset.mapWeeks){mapWeekPage+=b.dataset.mapWeeks==='older'?1:-1;refreshMapDetail();return;}
 if(b.dataset.mapReview){mapTab='sets';mapTableState.expanded.add(b.dataset.mapReview);refreshMapDetail();return;}
 if(b.closest('#centerMapDialog')&&b.dataset.adsetToggle!==undefined){e.stopImmediatePropagation();const key=b.dataset.adsetToggle;mapTableState.expanded.has(key)?mapTableState.expanded.delete(key):mapTableState.expanded.add(key);refreshMapDetail();}
});
document.addEventListener('change',e=>{if(!e.target.closest('#centerMapDialog'))return;const key={map_adsetDelivery:'delivery',map_adsetMetric:'metric',map_adsetOrder:'order'}[e.target.id];if(key){e.stopImmediatePropagation();mapTableState[key]=e.target.value;refreshMapDetail();}});
function previewMapCenter(target){const b=target.closest('[data-map-center]'),tip=$('mapHover');if(!tip||!b)return;const m=mapModels.find(m=>m.id===b.dataset.mapCenter);if(!m)return;mapPreviewId=m.id;
 const metro=b.classList.contains('metro-pin');
 tip.classList.toggle('metro-preview',metro);tip.style.removeProperty('left');tip.style.removeProperty('top');
 if(metro){
  const cpl=overviewReading(m.s,'cpl').value,cpb=overviewReading(m.s,'cpb').value;
  tip.innerHTML=`<b>${esc(m.name)} · ${esc(m.label)}</b><span>CPL ${money(cpl)} · CPB ${money(cpb)}</span><small>${esc(m.brand==='English'?'Sparks English':m.brand)} · ${m.alerts.length} ad set alerts (7D)</small>`;
  tip.hidden=false;
  const panel=b.closest('.center-world').getBoundingClientRect(),r=b.getBoundingClientRect();
  tip.style.left=Math.max(4,Math.min(panel.width-tip.offsetWidth-6,r.left-panel.left))+'px';
  tip.style.top=((r.top-tip.offsetHeight>0?r.top-tip.offsetHeight-7:r.bottom+7)-panel.top)+'px';
  return;
 }
 tip.innerHTML=`<b>${esc(m.name)} · ${esc(m.label)}</b><span>${esc(m.brand)} · ${integer(MetricScorecards.read(m.s,'results').value)} Results · ${integer(overviewReading(m.s,'leads').value)} Leads · ${integer(overviewReading(m.s,'booking').value)} Booking</span><small>${esc(m.reason)}${m.alerts.length?' · '+m.alerts.length+' ad set alerts (7D)':''}</small>`;tip.hidden=false;}
document.addEventListener('pointerover',e=>previewMapCenter(e.target));document.addEventListener('focusin',e=>previewMapCenter(e.target));
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-map-center]')&&!e.relatedTarget?.closest('[data-map-center]')&&$('mapHover'))$('mapHover').hidden=true;});
document.addEventListener('focusout',e=>{if(e.target.closest('[data-map-center]')&&$('mapHover'))$('mapHover').hidden=true;});
let mapDrag=null;
document.addEventListener('pointerdown',e=>{const v=e.target.closest('.map-viewport');if(!v||e.pointerType!=='mouse'||e.button!==0||e.target.closest('button'))return;mapDrag={v,x:e.clientX,y:e.clientY,left:v.scrollLeft,top:v.scrollTop};v.setPointerCapture(e.pointerId);v.classList.add('map-dragging');});
document.addEventListener('pointermove',e=>{if(!mapDrag)return;mapDrag.v.scrollLeft=mapDrag.left+mapDrag.x-e.clientX;mapDrag.v.scrollTop=mapDrag.top+mapDrag.y-e.clientY;});
function endMapDrag(){mapDrag?.v.classList.remove('map-dragging');mapDrag=null;}
document.addEventListener('pointerup',endMapDrag);document.addEventListener('pointercancel',endMapDrag);
