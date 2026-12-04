(()=>{
 const checks=[],ok=(name,v)=>{console.debug('GEOGRAPHY QA',name);checks.push({name,ok:!!v});if(!v)throw Error(name);};
 const paint=()=>{refreshData();priorityData=buildPriorities();refreshCenterMap();};
 const reset=()=>{scope='MY';workView='centers';for(const id of ['centerFilter','accountFilter','campaignFilter','roleFilter','messageFilter'])$(id).value='ALL';$('brandFilter').value='English';$('searchFilter').value='';paint();};
 reset();
 ok('My map contains only assigned center codes',mapModels.every(m=>A.MINE.includes(m.code))&&mapModels.length===A.MINE.length);
 ok('Unassigned centers hidden',!mapModels.some(m=>['TJD','BGR','BSD','DPK','CKR'].includes(m.code)));
 ok('Makassar is mapped, not unresolved',mapModels.some(m=>m.code==='MKS'&&m.region==='makassar'));
 ok('Sidoarjo is mapped in Java',mapModels.some(m=>m.code==='SDJ'&&m.region==='sidoarjo')&&MAP_REGIONS.sidoarjo.island==='java');
 ok('Sulawesi is visible for assigned MKS',!!document.querySelector('[data-island="sulawesi"]'));
 ok('Bali is hidden in My assignments',!document.querySelector('[data-island="bali"]'));
 const geo=code=>MapGeography.project(MAP_ANCHORS[code]);
 ok('Tangerang west of Jakarta west of Bekasi',geo('TCT').x<geo('TBT').x&&geo('TBT').x<geo('BHI').x);
 ok('Bogor and Cibinong south of Jakarta',geo('BTY').y>geo('CBN').y&&geo('CBN').y>geo('TBT').y);
 ok('Makassar northeast of Java in island overview',MapGeography.project(MAP_ANCHORS.MKS,'islands').x>MapGeography.project(MAP_ANCHORS.TBT,'islands').x&&MapGeography.project(MAP_ANCHORS.MKS,'islands').y<MapGeography.project(MAP_ANCHORS.TBT,'islands').y);
 ok('Metro has actual administrative polygons',MAP_BOUNDARIES.length===13&&MAP_BOUNDARIES.some(f=>f.name==='Kota Jakarta Utara'));
 document.querySelector('[data-map-region="metro"]').click();
 ok('My metro shows 9 geographic pins',document.querySelectorAll('.geo-center-pin').length===9);
 const pinsFit=()=>{
   const viewport=document.querySelector('.map-viewport');
   const bounds=viewport.getBoundingClientRect();
   const expected=mapModels.filter(m=>m.region==='metro');
   const pins=[...viewport.querySelectorAll('.metro-pin')];
   if(!expected.length||pins.length!==expected.length)return false;
   const boxes=pins.map(pin=>pin.getBoundingClientRect());
   return expected.every(m=>pins.some(p=>p.dataset.mapCenter===m.id))&&boxes.every((r,i)=>
     r.width>0&&r.height>0&&r.left>=bounds.left&&r.right<=bounds.right+1&&r.top>=bounds.top&&r.bottom<=bounds.bottom+1&&
     boxes.every((o,j)=>i===j||r.right<=o.left||o.right<=r.left||r.bottom<=o.top||o.bottom<=r.top));
 };
 ok('My assignment pins fit over the street map',!!document.querySelector('.metro-terrain image')&&pinsFit());
 scope='ALL';refreshCenterMap();
 ok('All assignments exposes other centers',mapModels.some(m=>m.code==='TJD')&&mapModels.some(m=>m.code==='BSD'));
 ok('All centers labels do not overlap',pinsFit());
 $('brandFilter').value='ALL';refreshCenterMap();
 ok('Two-brand labels do not overlap',pinsFit());
 reset();$('centerFilter').value='TBT';paint();
 ok('Single center filter limits pins',mapModels.length===1&&mapModels[0].code==='TBT');
 reset();const dates=[$('startFilter').value,$('endFilter').value];$('startFilter').value='2026-11-01';$('endFilter').value='2026-11-03';$('accountFilter').value='Third';paint();
 ok('Third account scope shows assigned ad set only',mapModels.length>0&&mapModels.every(m=>m.code==='CL.JU'&&m.items.every(r=>MY_THIRD_ADSETS.includes(r.adset))));
 ok('Both confirmed Third ad sets are owned',MY_THIRD_ADSETS.every(adset=>ownedRow({brand:'English',account:'Third',adset,center:'CL.JU'}))&&!ownedRow({brand:'English',account:'Third',adset:'ALLS-ENG-JU_T_D_W_TA_2/11/26',center:'CL.JU'}));
 ok('Third rows obey ownership',selected.every(r=>MY_THIRD_ADSETS.includes(r.adset))&&mapModels.reduce((n,m)=>n+m.items.length,0)===selected.length);
 $('startFilter').value=dates[0];$('endFilter').value=dates[1];reset();workView='preheat';paint();
 ok('Preheat is not a physical branch',mapModels.every(m=>m.code==='C.IN'&&m.region==='unmapped')&&!document.querySelector('[data-island]'));
 reset();mapRegion='islands';refreshCenterMap();
 const m=mapModels.find(m=>m.code==='MKS'),s=summaryAggregate(selected.filter(r=>r.center==='MKS'));
 ok('MKS metrics reconcile',m.s.spend===s.spend&&m.s.leads===s.leads&&m.s.booking===s.booking);
 document.querySelector('.geo-region-pin[data-map-region="makassar"]').click();
 ok('Makassar opens its local landmark scene',document.querySelectorAll('.map-scene .setiabudi-landmarks title').length===5);
 document.querySelector('[data-map-center="English|MKS"]').click();
 ok('Makassar click opens correct center',mapFocus.code==='MKS'&&$('centerMapDialog').open);
 $('centerMapDialog').close();reset();mapRegion='islands';refreshCenterMap();
 return {passed:checks.length,checks};
})()
