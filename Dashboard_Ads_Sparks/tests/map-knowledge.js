// Run in the portable dashboard. The fixture isolates center, cluster and brand attribution.
(()=>{
 const assert=(condition,message)=>{if(!condition)throw Error(message);};
 const old={rows,scopedRows,selected,scope,workView,region:mapRegion,brand:$('brandFilter').value,priorityData};
 const make=(center,brand,results)=>({center,brand,results,account:'Main',campaign:'Traffic',adset:center+'_T_M_W',ad:'Ad',day:'2026-12-01',objective:'Traffic',resultType:'Messages',format:'Image',status:'active',spend:100000,leads:2,booking:1,impressions:100,clicks:2,views:0,plays3:0,plays100:0,frequency:1,raw:{}});
 try{
  scope='ALL';workView='centers';priorityData={sets:[]};
  const clusterCodes=['CL.JU','CL.BGR','CL.JB','CL.JBS','CL.JTB','CL.DPK','CL.TGR','CL.TS','CL.JKS','CL.BKS','C.SBY'];
  rows=[...clusterCodes.map(c=>make(c,'English',10)),...['TJD','SGB','SKL','CBR','TMI','DSW','CNR','PPN','MDN','SMG','TBT','PLU'].map(c=>make(c,'English',2)),make('TMN','SLSA',6),make('MDN','SLSA',3)];
  selected=scopedRows=rows;
  $('brandFilter').value='English';mapRegion='islands';refreshCenterMap();
  assert(mapModels.every(m=>m.brand==='English'),'Brand leaked');
  const find=c=>mapModels.find(m=>m.code===c);
  for(const c of clusterCodes)assert(find(c)?.cluster&&find(c).s.results===10&&find(c).items.length===1,'Cluster attribution: '+c);
  assert(find('TJD').s.results===2&&find('CL.JB').sites.length===3,'West Jakarta double count');
  assert(find('PLU').region==='unmapped'&&!find('TMN'),'Unknown or other brand shown on map');
  const west=document.querySelector('.national-west'),east=document.querySelector('.national-east');
  assert(west?.textContent==='Sabang'&&east?.textContent==='Merauke','National map extent');
  for(const [region,code] of [['medan','MDN'],['semarang','SMG'],['surabaya','C.SBY']]){
   mapRegion='islands';refreshCenterMap(false);
   const selector='[data-map-region="'+region+'"]';
   let button=document.querySelector('.national-pin'+selector)||document.querySelector('#nationalCityList '+selector);
   if(!button){
    document.querySelector('[data-national-island="java"]').click();
    button=document.querySelector('#nationalCityList '+selector);
   }
   button.click();
   document.querySelector('.map-viewport [data-map-center="English|'+code+'"]').click();
   assert($('centerMapDialog').open&&mapFocus.code===code,'Center popup: '+code);
   const doc=new DOMParser().parseFromString(centerStreetMap(mapFocus),'text/html');
   const query=new URL(doc.querySelector('iframe').src).searchParams.get('q');
   assert(!query.includes('undefined')&&query!=='Indonesia','Missing Google Maps location: '+code);
   if(code==='C.SBY')assert(doc.querySelectorAll('option').length===2&&query.includes('Sulawesi'),'Surabaya branch locations');
   if(code==='SMG')assert(doc.querySelector('.center-location-heading p').textContent.includes('Area-level'),'Unknown exact address');
   if(code==='MDN')assert(query.includes('Yamin'),'Medan confirmed address');
   $('centerMapDialog').close();
  }
  $('brandFilter').value='SLSA';selected=rows.filter(r=>r.brand==='SLSA');mapRegion='metro';refreshCenterMap();
  assert(mapModels.length===2&&find('TMN').s.results===6&&document.querySelector('[data-map-center="SLSA|TMN"]'),'SLSA Tamini missing');
  $('brandFilter').value='ALL';selected=rows;refreshCenterMap();
  const both=[...document.querySelectorAll('.metro-stop')].find(el=>el.querySelector('[data-map-center="English|TMI"]'));
  assert(both?.querySelector('[data-map-center="SLSA|TMN"]')&&find('TMI').s.results===2,'Tamini shared pin or separate reports');
  const pins=[...document.querySelectorAll('.metro-pin')].map(p=>p.getBoundingClientRect());
  assert(pins.every((a,i)=>pins.every((b,j)=>i===j||a.right<=b.left+.1||b.right<=a.left+.1||a.bottom<=b.top+.1||b.bottom<=a.top+.1)),'Metro label collision');
  assert(!offMapReports([find('PLU')]).includes('Canvas audiences')&&offMapReports([{code:'C.IN',id:'English|C.IN',tone:'unknown',label:'Canvas'}]).includes('Canvas audiences'),'Unmapped and Canvas');
  return {clusters:clusterCodes.length,metroPins:pins.length,ok:true};
 }finally{
  if($('centerMapDialog').open)$('centerMapDialog').close();
  ({rows,scopedRows,selected,scope,workView,priorityData}=old);
  $('brandFilter').value=old.brand;mapRegion=old.region;refreshCenterMap();
 }
})()
