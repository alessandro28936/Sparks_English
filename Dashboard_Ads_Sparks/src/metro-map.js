// Screen-space labels keep a readable size as the geographic view changes.
const MetroMap=(()=>{
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
  const overlaps=(a,b,gap=0)=>a.x<b.x+b.w+gap&&a.x+a.w+gap>b.x&&a.y<b.y+b.h+gap&&a.y+a.h+gap>b.y;
  const streets='__CITY_MAP_jabodetabek__';
  const northwest=MapGeography.project([105.65,-5.48]),southeast=MapGeography.project([108.15,-7.23]);
  let observer;
  function fit(points,w,h){
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
    const x1=Math.min(...xs),x2=Math.max(...xs),y1=Math.min(...ys),y2=Math.max(...ys);
    const padX=clamp(w*.09,30,110),padTop=clamp(h*.15,58,88),padBottom=clamp(h*.10,40,65);
    const scale=Math.min((w-2*padX)/Math.max(300,x2-x1),(h-padTop-padBottom)/Math.max(270,y2-y1));
    const dx=(w-(x1+x2)*scale)/2,dy=(h+padTop-padBottom-(y1+y2)*scale)/2;
    return {scale,dx,dy,screen:p=>({x:dx+p.x*scale,y:dy+p.y*scale})};
  }
  function dock(rect,p){
    return {x:clamp(p.x,rect.x,rect.x+rect.w),y:clamp(p.y,rect.y,rect.y+rect.h)};
  }
  function place(groups,w,h){
    const boxes=[];
    // Pack the most crowded geographic neighborhoods first. Labels are always
    // clamped inside the scene, including the initial phone viewport.
    const crowd=g=>groups.filter(o=>Math.hypot(g.p.x-o.p.x,g.p.y-o.p.y)<85).length;
    for(const g of [...groups].sort((a,b)=>crowd(b)-crowd(a)||a.code.localeCompare(b.code))){
      const {p}=g;
      const cx=p.x-g.w/2,cy=p.y-g.h-17;
      let best=null,bestCost=Infinity;
      function consider(x,y){
        const box={x:clamp(x,5,w-g.w-5),y:clamp(y,52,h-g.h-31),w:g.w,h:g.h};
        if(boxes.some(b=>overlaps(b,box,3)))return;
        const end=dock(box,p);
        const hides=groups.some(o=>o!==g&&overlaps(box,{x:o.p.x-3,y:o.p.y-3,w:6,h:6}));
        const coversPin=overlaps(box,{x:p.x-8,y:p.y-10,w:16,h:18},2);
        const cost=Math.hypot(end.x-p.x,end.y-p.y)+.16*Math.hypot(box.x-cx,box.y-cy)+(hides?95:0)+(coversPin?40:0);
        if(cost<bestCost){best=box;bestCost=cost;}
      }
      for(let r=0;r<Math.max(w,h);r+=9){
        if(r===0)consider(cx,cy);
        else for(let d=-r;d<=r;d+=9){
          consider(cx+d,cy-r);consider(cx+d,cy+r);
          if(Math.abs(d)!==r){consider(cx-r,cy+d);consider(cx+r,cy+d);}
        }
        if(best&&r>bestCost+g.w+12)break;
      }
      if(!best){
        // Repack a very narrow, two-brand view into geographic rows.
        // Row and column order still follow the anchors and all entries stay reachable.
        const ordered=[...groups].sort((a,b)=>a.p.y-b.p.y);
        const cell=Math.max(...groups.map(s=>s.w))+4,cols=Math.max(1,Math.floor((w-8)/cell));
        let y=53;
        for(let i=0;i<ordered.length;i+=cols){
          const row=ordered.slice(i,i+cols).sort((a,b)=>a.p.x-b.p.x);
          row.forEach((s,j)=>{s.x=(w-row.length*cell)/2+j*cell;s.y=y;});
          y+=Math.max(...row.map(s=>s.h))+4;
        }
        return;
      }
      Object.assign(g,best);boxes.push(best);
    }
  }
  function pinButton(m,multi){
    const alerts=m.alerts.length;
    const alert=alerts?`<span class="metro-alert" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M8 1.5 15 14H1Z" fill="currentColor"/><path d="M8 5v4m0 1.5v1" stroke="white" stroke-width="1.7"/></svg>${alerts}</span>`:'';
    return `<button type="button" class="metro-pin map-center-badge geo-center-pin tone-${m.tone}" data-map-center="${esc(m.id)}" aria-haspopup="dialog" aria-label="${esc(m.name+' · '+m.brand+' · '+m.label+' · '+alerts+' ad set alerts')}"><i aria-hidden="true"></i><b>${esc(m.code)}</b>${multi?`<small>${m.brand==='English'?'SE':'SLSA'}</small>`:m.cluster?'<small>Cluster</small>':''}${alert}</button>`;
  }
  function paint(scene,models){
    const w=scene.clientWidth,h=scene.clientHeight;
    if(w<100||h<100||!models.length)return;
    const small=scene.parentElement.clientWidth<600;
    const brandLabels=$('brandFilter').value==='ALL';
    const byCode=new Map();
    for(const m of models){
      const site=m.code==='TMN'?'TMI':m.code;
      if(!byCode.has(site))byCode.set(site,[]);
      byCode.get(site).push(m);
    }
    const groups=[...byCode.entries()].map(([code,items])=>({code,items,anchor:MapGeography.project(MAP_ANCHORS[code])}));
    const frame=fit(groups.map(g=>g.anchor),w,h);
    const focus=scene.contains(document.activeElement)?document.activeElement.dataset.mapCenter:null;
    scene.innerHTML=groups.map(g=>`<div class="metro-stop">${g.items.map(m=>pinButton(m,brandLabels)).join('')}</div>`).join('');
    const stops=scene.querySelectorAll('.metro-stop');
    groups.forEach((g,i)=>Object.assign(g,{p:frame.screen(g.anchor),w:stops[i].offsetWidth,h:stops[i].offsetHeight}));
    place(groups,w,h);
    // On a short phone, a second brand can require more rows than fit at the default height.
    const needed=Math.ceil(Math.max(...groups.map(g=>g.y+g.h))+30);
    if(needed>h){
      scene.parentElement.style.setProperty('--metro-height',needed+'px');
      return paint(scene,models);
    }
    groups.forEach((g,i)=>{stops[i].style.left=g.x+'px';stops[i].style.top=g.y+'px';});
    const marks=groups.map(g=>{
      const {p}=g,e=dock(g,p);
      return `<g color="#629174"><path d="M${p.x} ${p.y}L${e.x} ${e.y}" stroke="#547a6b" opacity=".83" fill="none"/>${g.items[0].cluster?`<circle cx="${p.x}" cy="${p.y}" r="8" fill="#f3f6e9" stroke="#557466" stroke-dasharray="3 2"/><circle cx="${p.x}" cy="${p.y}" r="2.5" fill="#557466"/>`:mapBuilding(p.x,p.y,small?.24:.34)}</g>`;
    }).join('');
    const places=[['Jakarta Bay',106.84,-6.02],['Jakarta',106.826,-6.195],['Tangerang',106.62,-6.23],['Bekasi',107.06,-6.23],['Depok',106.838,-6.425],['Bogor',106.835,-6.615]];
    const labels=places.map(([name,lon,lat])=>{
      const p=frame.screen(MapGeography.project([lon,lat])),len=name.length*(small?7:9);
      const box={x:p.x-len/2,y:p.y-9,w:len,h:18};
      if(box.x<6||box.x+len>w-6||box.y<50||box.y+18>h-24||groups.some(g=>overlaps(g,box,4)))return '';
      return `<text x="${p.x}" y="${p.y}" class="metro-place" text-anchor="middle">${name.toUpperCase()}</text>`;
    }).join('');
    const km=small?5:10,bar=km*900/111.32*frame.scale;
    scene.insertAdjacentHTML('afterbegin',`<svg class="metro-terrain" aria-hidden="true" viewBox="0 0 ${w} ${h}"><g transform="translate(${frame.dx} ${frame.dy}) scale(${frame.scale})"><image href="${streets}" x="${northwest.x}" y="${northwest.y}" width="${southeast.x-northwest.x}" height="${southeast.y-northwest.y}" preserveAspectRatio="none"/>${MapGeography.metroDistricts()}</g>${labels}${marks}<g transform="translate(16 ${h-17})" class="metro-scale"><path d="M0-4v4h${bar}v-4"/><text x="${bar+7}" y="3">${km} km</text></g></svg><div class="metro-heading"><strong>Jabodetabek</strong><small>${groups.length} ${groups.length===1?'location':'locations'}</small></div><div class="metro-north" aria-label="North up">N<svg viewBox="0 0 20 24"><path d="M10 1 18 21 10 16Z" fill="#8aa394"/><path d="M10 1 2 21 10 16Z" fill="#315f4f"/></svg></div><span class="metro-credit"><a target="_blank" rel="noopener" href="https://openfreemap.org/">OpenFreeMap</a> · <a target="_blank" rel="noopener" href="https://openmaptiles.org/">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></span>`);
    if(focus)[...scene.querySelectorAll('[data-map-center]')].find(b=>b.dataset.mapCenter===focus)?.focus({preventScroll:true});
  }
  function mount(scene,models){
    observer?.disconnect();
    if(!scene)return;
    let width=0,height=0;
    function draw(){
      if(width===scene.clientWidth&&height===scene.clientHeight)return;
      if(width!==scene.clientWidth)scene.parentElement.style.removeProperty('--metro-height');
      width=scene.clientWidth;height=scene.clientHeight;paint(scene,models);
    }
    draw();observer=new ResizeObserver(draw);observer.observe(scene);
  }
  return {mount};
})();
