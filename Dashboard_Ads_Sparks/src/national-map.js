// The artwork and pin anchors share the prototype's equirectangular projection.
const NationalMap=(()=>{
  const geography=`__NATIONAL_ATLAS_SVG__`;
  const islands={
    sumatra:{name:'Sumatra',badge:[185,116]},
    java:{name:'Jawa',badge:[237,387]},
    bali:{name:'Bali',badge:[468,407]},
    sulawesi:{name:'Sulawesi',badge:[636,207]}
  };
  const statuses={bad:'Needs attention',watch:'Watch',good:'On track',unknown:'No score',off:'Inactive'};
  let picked='';
  const project=([lon,lat])=>[8+(lon-93)*20,54+(8.1-lat)*16.6];
  const position=([x,y])=>`left:${x/10.4}%;top:${y/4.6}%`;
  function summary(models){
    const tone=Object.keys(statuses).find(t=>models.some(m=>m.tone===t))||'unknown';
    const alerts=models.reduce((sum,m)=>sum+m.alerts.length,0);
    const unit=models.some(m=>m.cluster)?'report':'center';
    return {tone,alerts,caption:models.length+' '+unit+(models.length===1?'':'s')};
  }
  function groups(mapped,regions){
    return Object.entries(islands).flatMap(([id,island])=>{
      const cities=regions.filter(([,r])=>r.island===id);
      if(!cities.length)return [];
      const ids=new Set(cities.map(([key])=>key));
      const locations=mapped.filter(m=>ids.has(m.region));
      return [{...island,id,cities,locations,...summary(locations)}];
    });
  }
  function scene(groups){
    const guides=[],buttons=[];
    for(const group of groups){
      const {id,name,badge,cities,tone,caption,alerts}=group;
      const anchors=cities.map(([key,city])=>({point:project(city.point),tone:summary(group.locations.filter(m=>m.region===key)).tone}));
      const distance=({point:[x,y]})=>Math.hypot(badge[0]-x,badge[1]-y);
      const nearest=anchors.reduce((a,b)=>distance(a)<=distance(b)?a:b).point;
      guides.push(`<path class="tone-${tone}" d="M${badge[0]},${badge[1]} L${nearest[0]},${nearest[1]}"/>`);
      for(const {point:[x,y],tone:cityTone} of anchors){
        guides.push(`<circle class="tone-${cityTone}" cx="${x}" cy="${y}" r="3.2"/>`);
      }
      const target=cities.length===1?`data-map-region="${cities[0][0]}"`:`data-national-island="${id}" aria-expanded="${picked===id}" aria-controls="nationalCityList"`;
      const description=[name,caption,statuses[tone],alerts+' ad set alerts'].join(' · ');
      buttons.push(`<button type="button" class="national-pin tone-${tone}" style="${position(badge)}" ${target} aria-label="${esc(description)}" title="${esc(description)}"><svg class="national-school" viewBox="0 0 60 70" aria-hidden="true">${mapBuilding(30,42,.7)}</svg><span><strong>${name}</strong><small>${caption}</small></span>${alerts?`<b class="national-alert" aria-hidden="true">!${alerts}</b>`:''}</button>`);
    }
    const labels=[
      ['Sabang',95.32,5.89,'west'],['Merauke',140.40,-8.49,'east'],
      ['Kalimantan',113.35,-.8],['Papua',137.7,-4],['Maluku',129.25,-2.4],['Nusa Tenggara',121.1,-9.9],
      ['Samudra Hindia',100.5,-7.9,'sea'],['Samudra Pasifik',134.4,4.5,'sea']
    ];
    return geography+`<svg viewBox="0 0 1040 460" preserveAspectRatio="none" class="national-guides" aria-hidden="true">${guides.join('')}</svg>`+
      labels.map(([label,lon,lat,type='land'])=>`<span class="national-label national-${type}" style="${position(project([lon,lat]))}">${label}</span>`).join('')+
      '<span class="national-north" aria-label="North">N<span>▲</span></span>'+buttons.join('');
  }
  function cityList(groups,mapped){
    const active=groups.find(g=>g.id===picked&&g.cities.length>1);
    if(!active)return '<div id="nationalCityList" hidden></div>';
    return `<section id="nationalCityList" class="national-cities" aria-label="${active.name}"><strong>${active.name}</strong><div>${active.cities.map(([id,city])=>{
      const {caption,tone,alerts}=summary(mapped.filter(m=>m.region===id));
      return `<button type="button" data-map-region="${id}" class="tone-${tone}"><span>${esc(city.name)}</span><small>${caption}${alerts?' · '+alerts+' alerts':''}</small></button>`;
    }).join('')}</div></section>`;
  }
  function toggle(id){picked=picked===id?'':id}
  function reset(){picked=''}
  return {groups,scene,cityList,toggle,reset};
})();
