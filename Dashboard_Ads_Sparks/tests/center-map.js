(()=>{
 const checks=[],ok=(name,v)=>{checks.push({name,ok:!!v});console.debug('MAP QA',name);if(!v)throw Error(name);};
 const make=(extra={})=>({brand:'English',center:'BHI',account:'Main',campaign:'Traffic',adset:'BHI_A',ad:'Ad',day:'2026-11-12',objective:'Traffic',resultType:'Messages',format:'Image',status:'active',spend:100000,results:20,leads:18,booking:4,impressions:100,clicks:1,views:0,plays3:0,plays100:0,frequency:1,raw:{},...extra});
 const state=r=>MapPerformance.classify(A.aggregate(r),r);
 ok('Empty is unknown, never inactive',state([]).tone==='unknown');
 ok('Confirmed inactive is gray',state([make({status:'inactive'})]).tone==='off');
 ok('Historical active does not override later inactive',state([make({day:'2026-11-11'}),make({status:'inactive'})]).tone==='off');
 ok('Conflicting latest delivery stays unknown',state([make(),make({status:'inactive'})]).tone==='unknown');
 ok('Complete healthy metrics green',state([make()]).tone==='good');
 for(const [rate,expected] of [[0,'bad'],[14.99,'bad'],[15,'warning'],[19.99,'warning'],[20,'good'],[null,'neutral']]){
  ok('Booking conversion tier '+rate,CostTargets.bookingRateTier(rate)===expected);
 }
 ok('Map warns at 15%',state([make({leads:20,booking:3})]).tone==='watch');
 ok('Map flags below 15%',state([make({leads:20,booking:2})]).tone==='bad');
 ok('Near CPR threshold yellow',state([make({spend:550000,leads:18,booking:4})]).tone==='watch');
 ok('High costs red',state([make({spend:1000000,leads:18,booking:4})]).tone==='bad');
 ok('Missing reports never green',state([make({leads:null})]).tone==='unknown');
 ok('Low spend stays unscored',state([make({spend:100})]).tone==='unknown');
 ok('Paid zero results red',state([make({results:0,leads:0,booking:0})]).tone==='bad');
 ok('SLSA weekly cells do not inherit English thresholds',scorecardCell(A.aggregate([make()]),'cpl','',false).includes('sc-neutral'));
 ok('SLSA without thresholds unscored',MapPerformance.classify(A.aggregate([make()]),[make()],null).tone==='unknown');
 ok('30 distinct branch locations including Makassar and Sidoarjo',new Set(CENTER_LOCATIONS.flatMap(x=>x.sites.map(([name])=>name))).size===30);
 ok('CL.JU one shared location group',CENTER_LOCATIONS.filter(x=>x.code==='CL.JU').length===1&&CENTER_LOCATIONS.find(x=>x.code==='CL.JU').sites.length===3);
 const bds=CENTER_LOCATIONS.find(x=>x.code==='BDS');
 ok('Setiabudi and Serpong are separate',bds.region==='bandung'&&bds.brand==='English'&&CENTER_LOCATIONS.find(x=>x.code==='BSD').region==='metro');
 ok('Setiabudi uses the confirmed branch pin',googleMapsUrl(branchMapQuery(bds,bds.sites[0][1])).endsWith('-6.8784639%2C107.597383'));
 const locationDoc=(code,index=0)=>new DOMParser().parseFromString(centerStreetMap(CENTER_LOCATIONS.find(m=>m.code===code),index),'text/html');
 for(const loc of CENTER_LOCATIONS){
  loc.sites.forEach((site,index)=>{
   const doc=locationDoc(loc.code,index),embed=new URL(doc.querySelector('iframe').src),link=new URL(doc.querySelector('a').href);
   ok('Google Maps destination '+loc.code+' '+site[0],embed.host==='maps.google.com'&&embed.searchParams.get('q')===link.searchParams.get('query')&&doc.querySelector('h3').textContent===site[0]);
  });
 }
 for(const [code,pin] of [['MKS','-5.1462713,119.4203072'],['SDJ','-7.4344126,112.6944417']]){
  ok(code+' opens confirmed Google Maps pin',new URL(locationDoc(code).querySelector('iframe').src).searchParams.get('q')===pin);
 }
 ok('Setiabudi with no delivery in range uses normal empty state',mapCenterModel(bds,'English',[],[]).tone==='unknown');
 navigate('overview');
 const before=JSON.stringify({sel:selected.map(r=>r.day+'|'+A.adIdentity(r)),center:$('centerFilter').value,dates:[$('startFilter').value,$('endFilter').value],delivery:adsetDelivery});
 const filter=$('searchFilter');
 const filterButton=document.querySelector('[data-map-filters]');
 ok('Global filters open by default',$('mapFilterDock').contains(filter)&&!$('mapFilterDock').hidden&&filterButton.getAttribute('aria-expanded')==='true');
 filter.focus();render();
 ok('Filter focus survives updates',document.activeElement===filter&&!$('mapFilterDock').hidden);
 filterButton.click();
 ok('Filters collapse above the map',$('mapFilterDock').hidden&&filterButton.getAttribute('aria-expanded')==='false');
 filterButton.click();
 ok('Filters reopen above the map',!$('mapFilterDock').hidden&&filterButton.getAttribute('aria-expanded')==='true');
 ok('Standalone Review first removed',!document.querySelector('.priority-review'));
 ok('Assigned islands include Sulawesi',!!document.querySelector('[data-island="sulawesi"]')&&!document.querySelector('[data-island="bali"]'));
 const m=mapModels.find(m=>m.code==='CBN'&&m.brand==='English');ok('Live center model present',!!m&&m.items.length>0);
 const total=summaryAggregate(selected.filter(r=>r.center==='CBN'&&r.brand==='English'));
 ok('Map metrics reconcile to source',m.s.spend===total.spend&&m.s.leads===total.leads&&m.s.booking===total.booking);
 ok('Each alert belongs to the correct brand/center',mapModels.every(m=>m.alerts.every(a=>m.codes.includes(a.center)&&a.items[0].brand===m.brand)));
 document.querySelector('[data-map-region="metro"]').click();
 ok('Metro expands to individual badges',document.querySelectorAll('.map-center-badge').length===9);
 const badge=document.querySelector('[data-map-center="English|CBN"]');badge.dispatchEvent(new PointerEvent('pointerover',{bubbles:true}));ok('Hover previews real center',!$('mapHover').hidden&&$('mapHover').textContent.includes('Cibinong'));
 document.querySelector('[data-map-zoom="in"]').click();ok('Zoom changes scene width',mapZoom>1&&document.querySelector('.map-scene').style.width!=='100%');
 document.querySelector('[data-map-center="English|CBN"]').click();ok('Center opens dialog',$('centerMapDialog').open&&mapFocus.code==='CBN');
 document.querySelector('[data-map-tab="weekly"]').click();ok('Weekly view uses two scorecards',$('mapDetailBody').querySelectorAll('.sc-card').length===2);
 ok('No brand-wide target applied to center',!$('mapDetailBody').querySelector('.sc-week-target'));
 const ws=MetricScorecards.build(mapFocus.items,$('startFilter').value,$('endFilter').value,latestSourceDay());ok('Weekly totals reconcile',ws.reduce((n,w)=>n+w.s.spend,0)===m.s.spend);
 document.querySelector('[data-map-tab="sets"]').click();
 ok('Popup controls have unique IDs',document.querySelectorAll('#adsetDelivery').length===1&&document.querySelectorAll('#map_adsetDelivery').length===1);
 ok('Popup has matching ad sets',mapAdDetails.length>0&&mapAdDetails.every(a=>a.center==='CBN'));
 const toggle=$('mapDetailBody').querySelector('[data-adset-toggle]');toggle.click();ok('Scoped expansion works',!!$('mapDetailBody').querySelector('.adset-child'));
 const ad=$('mapDetailBody').querySelector('[data-detail]');ok('Scoped ad identity resolves',!!findCreative(ad.dataset.detail));ad.click();ok('Ad detail opens above center',$('detailDialog').open);$('detailDialog').close();
 const delivery=$('mapDetailBody').querySelector('#map_adsetDelivery');ok('Both tables default to All ads',delivery.value==='all'&&$('adsetDelivery').value==='all');
 delivery.value='active';delivery.dispatchEvent(new Event('change',{bubbles:true}));ok('Popup delivery changes stay scoped',mapTableState.delivery==='active'&&adsetDelivery==='all');
 document.querySelector('[data-map-close]').click();
 document.querySelector('[data-map-center="English|CBN"]').click();document.querySelector('[data-map-tab="sets"]').click();
 ok('Reopened center defaults to All ads',$('map_adsetDelivery').value==='all');document.querySelector('[data-map-close]').click();
 ok('Overview selection unchanged',before===JSON.stringify({sel:selected.map(r=>r.day+'|'+A.adIdentity(r)),center:$('centerFilter').value,dates:[$('startFilter').value,$('endFilter').value],delivery:adsetDelivery}));
 document.querySelector('[data-map-alerts]').click();ok('Map contains action alerts',!$('mapAlertTray').hidden&&$('mapAlertTray').querySelectorAll('[data-priority-set]').length===priorityData.sets.length);
 const first=priorityData.sets[0];
 document.querySelector('.map-alert-preview').click();
 ok('Priority preview opens the named ad set with its reason',$('detailDialog').open&&$('detailContent').querySelector('h2').textContent===first.name&&$('detailContent').textContent.includes(first.issues[0].text));
 $('detailDialog').close();
 navigate('scorecards');ok('Filters restored on other views',$('searchFilter')===filter&&filter.closest('.filter-panel').getClientRects().length===1);ok('Map only appears on Overview',$('overviewMapSlot').innerHTML==='');navigate('overview');
 $('brandFilter').value='SLSA';$('brandFilter').dispatchEvent(new Event('change',{bubbles:true}));ok('SLSA uses temporary shared sites',mapModels.filter(m=>m.sites.length).every(m=>m.brand==='SLSA')&&$('overviewMapSlot').textContent.includes('Temporary shared locations'));
 $('brandFilter').value='English';$('brandFilter').dispatchEvent(new Event('change',{bubbles:true}));mapRegion='islands';mapZoom=1;refreshCenterMap();
 return {passed:checks.length,checks,centers:mapModels.length,liveCBN:{spend:total.spend,leads:total.leads,booking:total.booking}};
})()
