/* Period totals and matched ratios come from the same report index as Overview. */
const TrendExplorer = (() => {
  const metrics = TREND_METRICS;
  const fractions = {cpr:['spend','results'], cpl:['spend','leads'], cpb:['spend','booking'], leadRate:['leads','results'], bookingRate:['booking','leads']};
  const related = {results:['spend','cpr'], leads:['results','leadRate','cpl'], booking:['leads','bookingRate','cpb'], cpr:['spend','results'], cpl:['spend','leads','leadRate'], cpb:['spend','booking','bookingRate','leadRate'], leadRate:['results','leads','cpl'], bookingRate:['leads','booking','cpb']};
  const meta = key => metrics.find(m=>m.key===key) || {label:'Spend',format:money};
  const rate = key => key==='leadRate'||key==='bookingRate';
  const signed = (value,format) => (value>0?'+':value<0?'−':'')+format(Math.abs(value));
  const dates = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const range = days => days.length?dates.formatRange(new Date(days[0]+'T00:00:00Z'),new Date(days.at(-1)+'T00:00:00Z')):'Unavailable';
  let key='leads', group='center', showPrevious=true, expanded=false, model, drivers=[];

  function indexDays(items){
    const index=new Map();
    for(const r of items){if(!index.has(r.day))index.set(r.day,[]);index.get(r.day).push(r);}
    return index;
  }
  function previousDay(day,grain,days,months){
    if(grain!=='monthly')return PeriodLearning.shift(day,grain==='weekly'?-7*Math.ceil(days/7):-days);
    const d=new Date(day+'T00:00:00Z'), date=d.getUTCDate();
    d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-months);d.setUTCDate(date);
    return d.getUTCDate()===date?d.toISOString().slice(0,10):null;
  }
  function pair(current,previous,days,refs){
    const now=summaryAggregate(current),before=summaryAggregate(previous);
    const contexts=new Set([...current,...previous].map(resultContext));
    return {now,before,current,previous,days,refs,mixed:contexts.size>1||now.mixed||before.mixed,
      complete:days.length>0&&refs.length===days.length&&now.days.size===days.length&&before.days.size===refs.length};
  }
  function build(series,history,grain){
    const first=series[0].start,last=series.at(-1).end,length=PeriodLearning.dayCount(first,last);
    const months=(Number(last.slice(0,4))-Number(first.slice(0,4)))*12+Number(last.slice(5,7))-Number(first.slice(5,7))+1;
    const prior=indexDays(history);
    let omitted=0;
    const points=series.map(s=>{
      const days=[],refs=[];
      for(let d=s.start;d<=s.end;d=PeriodLearning.shift(d,1)){
        const previous=previousDay(d,grain,length,months);
        if(!previous){omitted++;continue;}
        days.push(d);refs.push(previous);
      }
      const included=new Set(days);
      return {...pair(s.items.filter(r=>included.has(r.day)),refs.flatMap(day=>prior.get(day)||[]),days,refs),start:s.start};
    });
    const all=pair(points.flatMap(p=>p.current),points.flatMap(p=>p.previous),points.flatMap(p=>p.days),points.flatMap(p=>p.refs));
    return {points,all,omitted,rankings:new Map(),mixedCurrent:new Set(all.current.map(resultContext)).size>1};
  }
  function reading(s,k){
    if(contextSensitive(k)&&s.mixed)return {value:null,note:'Select one Results context.'};
    return overviewReading(s,k);
  }
  function change(p,k){
    const a=reading(p.now,k),b=reading(p.before,k);
    const unavailable=(note,tone='neutral')=>({text:'—',tone,note,valid:false});
    if(contextSensitive(k)&&p.mixed)return unavailable('Select one brand, objective and Results type to compare.');
    if(k==='leadRate'&&(a.value>100||b.value>100))return unavailable('Results → Leads exceeds 100%. Check outcome attribution.','warning');
    if(a.partial||b.partial)return unavailable(a.note||b.note||'Incomplete outcome coverage.');
    if(!p.complete)return unavailable('Some dates have no matching day or no delivery data.');
    if(!Number.isFinite(a.value)||!Number.isFinite(b.value))return unavailable('No reported value or zero denominator.');
    const diff=a.value-b.value, tone=Math.abs(diff)<1e-9||k==='spend'?'neutral':(k.startsWith('cp')?diff<0:diff>0)?'good':'bad';
    const text=rate(k)?signed(diff,decimal)+' pp':b.value?signed(diff/b.value*100,percent):diff?'From 0':'0%';
    return {text,tone,note:'',valid:true,diff};
  }
  function groups(items,dimension){
    const map=new Map();
    for(const r of items){
      const fields=dimension==='center'?[r.center]:dimension==='campaign'?[r.brand,accountName(r),r.campaign]:[r.brand,accountName(r),r.campaign,r.adset];
      const id=JSON.stringify(fields);
      if(!map.has(id))map.set(id,{fields,items:[]});
      map.get(id).items.push(r);
    }
    return map;
  }
  function attribution(p,k,dimension){
    const delta=change(p,k);
    if(!delta.valid)return {reason:delta.note,rows:[]};
    const current=groups(p.current,dimension),previous=groups(p.previous,dimension),parts=fractions[k];
    const rows=[];let sum=0;
    for(const id of new Set([...current.keys(),...previous.keys()])){
      const c=current.get(id),b=previous.get(id),now=summaryAggregate(c?.items||[]),before=summaryAggregate(b?.items||[]);
      const components=parts||[k];
      if(k==='leadRate'&&(now.leadRate>100||before.leadRate>100)){
        return {reason:'Results → Leads exceeds 100% in '+(c||b).fields.at(-1)+'. Check outcome attribution before ranking.',rows:[]};
      }
      if([now,before].some(s=>s.rows&&components.some(v=>reading(s,v).partial))){
        return {reason:'Some outcomes are shared across groups. Try a broader grouping.',rows:[]};
      }
      let impact=now[k]-before[k];
      if(parts){
        const [num,den]=parts,baseRate=p.before[num]/p.before[den];
        impact=((now[num]-before[num])-baseRate*(now[den]-before[den]))/p.now[den]*(rate(k)?100:1);
      }
      if(!Number.isFinite(impact))return {reason:'Group outcomes cannot be reconciled.',rows:[]};
      sum+=impact;
      if(Math.abs(impact)>1e-9)rows.push({fields:(c||b).fields,now:reading(now,k).value,before:reading(before,k).value,impact,ref:(c||b).items[0]});
    }
    if(Math.abs(sum-delta.diff)>1e-7*Math.max(1,Math.abs(delta.diff)))return {reason:'Group totals do not reconcile with the selected scope.',rows:[]};
    return {rows:rows.sort((a,b)=>Math.abs(b.impact)-Math.abs(a.impact)),reason:''};
  }
  function target(p,k){
    const official=k==='leadRate'?80:k==='bookingRate'?20:CostTargets.limit(k,config);
    if(official)return official;
    // Explorer covers all contexts included by the dashboard filters.
    const planned=ScorecardTargets.target(p.days,k,$('brandFilter').value,ScorecardTargets.scopeKey('ALL'));
    return Number.isFinite(planned)&&planned>0?planned:null;
  }
  function graph(points,m){
    const vals=points.map(p=>{
      const a=reading(p.now,key),b=reading(p.before,key),d=change(p,key);
      const actual=contextSensitive(key)&&model.mixedCurrent?null:a.value;
      const previous=p.complete&&!(contextSensitive(key)&&model.all.mixed)?b.value:null;
      const goal=target(p,key);
      return {a:actual,b:previous,t:goal,partial:a.partial||p.now.days.size!==p.days.length,
        info:[range(p.days)+' · '+m.format(actual),a.note,p.now.days.size!==p.days.length?'Delivery dates are incomplete.':'',showPrevious?'Previous · '+range(p.refs)+' · '+m.format(previous):'',showPrevious?(d.note||'Change '+d.text):'',b.partial&&showPrevious?b.note:'',goal!==null?'Target · '+m.format(goal):''].filter(Boolean).join('\n')};
    });
    const hasTarget=vals.some(v=>v.t!==null),hasPrevious=vals.some(v=>v.b!==null);
    const flatTarget=hasTarget&&vals.every(v=>v.t===vals[0].t);
    const legend=`<div class="tx-legend">
      <span><b>Current</b> ${esc(range(model.all.days))}</span>
      ${showPrevious?'<span class="tx-prev"><b>Previous</b> '+esc(range(model.all.refs))+'</span>':''}
      ${hasTarget?'<span class="tx-target"><b>Target</b> '+(flatTarget?m.format(vals[0].t):'')+'</span>':''}</div>`;
    if(!vals.some(v=>v.a!==null||showPrevious&&v.b!==null))return legend+'<div class="chart-empty">'+(contextSensitive(key)&&model.all.mixed?'Select one brand, objective and Results type in Filters.':'No reported value for this metric in the selected periods.')+'</div>';
    const w=Math.max(260,Math.round(document.querySelector('#trendExplorer .tx-plot')?.clientWidth||620)),h=168,left=w<420?48:60,right=w<420?16:24,top=14,bottom=140;
    const peak=Math.max(1,...vals.flatMap(v=>[v.a||0,showPrevious?v.b||0:0,v.t||0]));
    const magnitude=10**Math.floor(Math.log10(peak/3));
    const step=[1,2,2.5,5,10].map(n=>n*magnitude).find(n=>n>=peak/3);
    const tick=fractions[key]?step:Math.max(1,Math.ceil(step));
    const max=Math.ceil(peak/tick)*tick;
    const levels=Array.from({length:Math.round(max/tick)+1},(_,i)=>i*tick);
    const x=i=>vals.length===1?(w+left-right)/2:left+(w-left-right)*i/(vals.length-1),y=v=>bottom-v/max*(bottom-top);
    const label=v=>rate(key)?decimal(v)+'%':(m.format===money?'Rp':'')+new Intl.NumberFormat('id-ID',{notation:'compact',maximumFractionDigits:1}).format(v);
    const axis=levels.map(value=>'<line class="tx-rule" x1="'+left+'" x2="'+(w-right)+'" y1="'+y(value)+'" y2="'+y(value)+'"/><text x="'+(left-8)+'" y="'+(y(value)+4)+'" text-anchor="end">'+label(value)+'</text>').join('');
    function line(field){
      let continuous=false,d='';
      for(const [i,v] of vals.entries()){
        if(!Number.isFinite(v[field])){continuous=false;continue;}
        d+=(continuous?' L':' M')+x(i)+' '+y(v[field]);continuous=true;
      }
      if(vals.length===1&&vals[0][field]!=null)d='M'+(x(0)-12)+' '+y(vals[0][field])+'h24';
      return '<path class="tx-line tx-'+field+'" d="'+d+'"/>';
    }
    // Each contiguous segment closes separately to preserve gaps in coverage.
    let fill='',segment='';
    vals.forEach((v,i)=>{
      if(v.a===null)return;
      segment+=(segment?' L':'M'+x(i)+' '+bottom+' L')+x(i)+' '+y(v.a);
      if(vals[i+1]?.a==null){fill+=segment+' L'+x(i)+' '+bottom+' Z ';segment='';}
    });
    const area='<defs><linearGradient id="txWash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#5e9d77" stop-opacity=".22"/><stop offset="1" stop-color="#5e9d77" stop-opacity=".02"/></linearGradient></defs><path d="'+fill+'" fill="url(#txWash)"/>';
    const spots=vals.map((v,i)=>{
      const leftEdge=i?(x(i-1)+x(i))/2:left-4,rightEdge=i+1<vals.length?(x(i)+x(i+1))/2:w-right+4;
      const dot=(n,cls)=>n===null?'':'<circle class="'+cls+'" cx="'+x(i)+'" cy="'+y(n)+'" r="'+(vals.length>70?1.5:3)+'"/>';
      const tone=v.partial?'tx-partial-dot':key==='leadRate'&&v.a>100?'tx-anomaly-dot':'tx-dot';
      return (showPrevious?dot(v.b,'tx-reference-dot'):'')+dot(v.a,tone)+'<rect class="tx-hit" tabindex="0" role="img" aria-label="'+esc(v.info)+'" data-tx-tip="'+esc(v.info)+'" x="'+leftEdge+'" y="0" width="'+(rightEdge-leftEdge)+'" height="'+bottom+'"/>';
    }).join('');
    const tickCount=Math.min(vals.length,w<450?3:7);
    const ticks=Array.from({length:tickCount},(_,i)=>Math.round(i*(vals.length-1)/Math.max(1,tickCount-1))).map(i=>{
      const d=points[i].start,label=new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',chartGrain==='monthly'?{month:'short',year:'numeric',timeZone:'UTC'}:{day:'numeric',month:'short',timeZone:'UTC'});
      return '<text x="'+x(i)+'" y="161" text-anchor="'+(vals.length===1?'middle':i===0?'start':i===vals.length-1?'end':'middle')+'">'+esc(label)+'</text>';
    }).join('');
    return legend+'<div class="tx-plot"><svg viewBox="0 0 '+w+' '+h+'" aria-label="'+esc(m.label+' trend')+'">'+area+axis+(hasTarget?line('t'):'')+(showPrevious?line('b'):'')+line('a')+spots+ticks+'</svg><output class="tx-tip" hidden></output></div>'+(showPrevious&&!hasPrevious?'<small class="tx-muted">No comparable previous points.</small>':'');
  }
  function ranking(p){
    const id=key+'|'+group;
    if(!model.rankings.has(id))model.rankings.set(id,attribution(p,key,group));
    return model.rankings.get(id);
  }
  function contributors(p){
    const result=ranking(p);
    drivers=result.rows;
    const beneficial=r=>key.startsWith('cp')?r.impact<0:r.impact>0;
    const visible=expanded?drivers:[...drivers.filter(beneficial).slice(0,3),...drivers.filter(r=>!beneficial(r)).slice(0,3)];
    const impactFormat=rate(key)?n=>decimal(n)+' pp':meta(key).format;
    const heading='<div class="tx-heading"><h4>Performance contributors</h4><select id="txGroup" aria-label="Group contributors">'+[['center','Center'],['campaign','Campaign'],['adset','Ad set']].map(([k,l])=>'<option value="'+k+'" '+(k===group?'selected':'')+'>'+l+'</option>').join('')+'</select></div>';
    if(!visible.length)return heading+'<p class="tx-muted">'+esc(result.reason||'No group changed this metric.')+'</p>';
    const method=fractions[key]?'Impact combines the change in each group’s numerator and denominator, using the previous overall rate and the current overall denominator.':'Impact is the group’s change in reported outcomes.';
    return heading+'<div class="tx-scroll"><table><thead><tr><th>'+({center:'Center',campaign:'Campaign',adset:'Ad set'}[group])+'</th><th>Current</th><th>Previous</th><th>Impact on change</th></tr></thead><tbody>'+visible.map(r=>'<tr><td><button class="text-button" data-tx-driver="'+drivers.indexOf(r)+'">'+esc(r.fields.at(-1)||'Unknown')+' ↗</button>'+(group==='center'?'':'<small>'+esc(r.fields.slice(0,-1).join(' · '))+'</small>')+'</td><td>'+meta(key).format(r.now)+'</td><td>'+meta(key).format(r.before)+'</td><td class="tx-'+(beneficial(r)?'good':'bad')+'">'+signed(r.impact,impactFormat)+'</td></tr>').join('')+'</tbody></table></div>'+(drivers.length>visible.length||expanded?'<button class="text-button" data-tx-all>'+ (expanded?'Show fewer':'View all contributors ('+drivers.length+')')+'</button>':'')+'<details class="tx-method"><summary>How impact is calculated</summary><p>'+method+' Group impacts add up to the overall change before rounding.</p></details>';
  }
  function spark(values){
    const available=values.filter(Number.isFinite);
    if(available.length<2)return '<i aria-hidden="true"></i>';
    const min=Math.min(...available),max=Math.max(...available);
    let path='',drawing=false;
    values.forEach((v,i)=>{
      if(!Number.isFinite(v)){drawing=false;return;}
      const y=max===min?9:16-(v-min)/(max-min)*14;
      path+=(drawing?'L':'M')+(1+54*i/(values.length-1)).toFixed(1)+' '+y.toFixed(1);
      drawing=true;
    });
    return '<svg viewBox="0 0 56 18" aria-hidden="true"><path d="'+path+'"/></svg>';
  }
  function panel(){
    const p=model.all,m=meta(key),d=change(p,key);
    const nav=metrics.map(item=>{
      const delta=change(p,item.key);
      const values=model.points.map(pt=>{
        if(contextSensitive(item.key)&&model.mixedCurrent)return null;
        const v=reading(pt.now,item.key);
        return v.partial||pt.now.days.size!==pt.days.length?null:v.value;
      });
      return `<button data-tx-key="${item.key}" aria-pressed="${key===item.key}" title="${esc(delta.note||'Change vs previous period')}">
        <span>${item.label.replace(' (%)','')}</span>${spark(values)}<b class="tx-${delta.tone}">${delta.tone==='warning'?'Check':delta.text}</b></button>`;
    }).join('');
    const details=related[key].map(k=>{const delta=change(p,k);return '<span title="'+esc(delta.note)+'">'+meta(k).label.replace(' (%)','')+' <b class="tx-'+delta.tone+'">'+delta.text+'</b></span>';}).join('');
    const current=reading(p.now,key),previous=reading(p.before,key);
    const coveragePending=!d.valid&&(current.partial||previous.partial)&&d.tone!=='warning';
    const headline=coveragePending?m.label.replace(' (%)','')+' comparison pending':d.valid?m.label.replace(' (%)','')+(d.diff>0?' increased':d.diff<0?' decreased':' was unchanged')+(d.diff?' · '+d.text:''):d.note;
    const lead=ranking(p).rows[0],impactFormat=rate(key)?n=>decimal(n)+' pp':m.format;
    const coverage=[['Current',current],['Previous',previous]].filter(([,v])=>v.partial)
      .map(([period,v])=>period+' '+integer(v.coverage.rows)+'/'+integer(v.coverage.totalRows)).join(' · ');
    const source=coveragePending?'<p class="tx-source">Outcome rows matched · '+coverage+
      ' <button class="text-button" data-view="issues">Review data issues ↗</button></p>':
      lead?'<p class="tx-source"><b>'+esc(lead.fields.at(-1))+'</b> had the largest impact on '+m.label.replace(' (%)','')+' ('+signed(lead.impact,impactFormat)+').</p>':'';
    const calendar=model.omitted?'<small class="tx-muted">'+model.omitted+' calendar date(s) omitted because the comparison month has no matching date.</small>':'';
    const basis=fractions[key]?m.hint:'Total per '+({daily:'day',weekly:'week',monthly:'month'}[chartGrain]);
    return `<div class="tx-layout">
      <section class="card tx-chart" aria-label="Trend Explorer">
        <div class="tx-heading"><div><small>Trend Explorer</small><div class="tx-metric-title"><h3>${m.label}</h3><span class="tx-basis">${esc(basis)}</span></div></div>
          <label class="tx-switch"><input type="checkbox" role="switch" id="txPrevious" ${showPrevious?'checked':''}> Compare previous</label></div>
        ${calendar}${graph(model.points,m)}
      </section>
      <section class="card tx-nav" role="group" aria-label="Metric Navigator"><div class="tx-nav-heading"><h3>Metric Navigator</h3><small>vs previous</small></div>${nav}</section>
    </div>
    <section class="card tx-diagnosis"><div class="tx-diagnosis-heading"><small>Performance Diagnosis</small></div>
      <h3 class="tx-${d.tone}">${esc(headline)}</h3>${source}<div class="tx-related">${details}</div>
      <details class="tx-drivers" ${model.detailsOpen?'open':''}><summary>Explore contributors</summary>
        <div class="tx-driver-body">${model.detailsOpen?contributors(p):''}</div>
      </details>
    </section>`;
  }
  function refresh(focus){
    const host=$('trendExplorer');if(!host||!model)return;
    model.detailsOpen=!!host.querySelector('.tx-drivers[open]');host.innerHTML=panel();
    observePlot();
    if(focus)host.querySelector(focus)?.focus({preventScroll:true});
  }
  document.addEventListener('toggle',e=>{
    if(!e.target.matches?.('#trendExplorer .tx-drivers')||!e.target.isConnected)return;
    const body=e.target.querySelector('.tx-driver-body');
    if(e.target.open&&!body.hasChildNodes())body.innerHTML=contributors(model.all);
  },true);
  document.addEventListener('change',e=>{
    if(e.target.id==='txPrevious'){showPrevious=e.target.checked;refresh('#txPrevious');}
    if(e.target.id==='txGroup'){group=e.target.value;expanded=false;refresh('#txGroup');}
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('#trendExplorer button');if(!b)return;
    if(b.dataset.txKey){key=b.dataset.txKey;expanded=false;refresh('[data-tx-key="'+key+'"]');}
    if(b.hasAttribute('data-tx-all')){expanded=!expanded;refresh('[data-tx-all]');}
    if(b.hasAttribute('data-tx-driver')){
      const r=drivers[Number(b.dataset.txDriver)].ref;
      if(group==='center')$('centerFilter').value=r.center;
      else {
        $('brandFilter').value=r.brand;$('accountFilter').value=accountName(r);updateOptions();$('campaignFilter').value=r.campaign;
        if(group==='adset'){$('centerFilter').value=r.center;$('searchFilter').value=r.adset;}
      }
      navigate('creatives');
    }
  });
  function tooltip(e){
    const tip=e.target.closest?.('[data-tx-tip]');if(!tip)return;
    const output=tip.closest('.tx-plot').querySelector('output');
    output.textContent=tip.dataset.txTip;output.hidden=e.type==='pointerout'||e.type==='focusout';
  }
  for(const type of ['pointerover','pointerout','focusin','focusout','click'])document.addEventListener(type,tooltip);
  const plotResize=new ResizeObserver(entries=>{
    for(const {target:plot,contentRect} of entries){
      if(!plot.isConnected||!model)continue;
      const svg=plot.querySelector('svg');
      if(!svg||Math.abs(svg.viewBox.baseVal.width-Math.max(260,contentRect.width))<2)continue;
      const holder=document.createElement('div');holder.innerHTML=graph(model.points,meta(key));
      const resized=holder.querySelector('svg');if(resized)svg.replaceWith(resized);
    }
  });
  function observePlot(){plotResize.disconnect();const plot=document.querySelector('#trendExplorer .tx-plot');if(plot)plotResize.observe(plot);}
  function render(series){
    model=build(series,trendHistoryRows(),chartGrain);expanded=false;
    requestAnimationFrame(observePlot);
    return '<div id="trendExplorer" class="trend-explorer">'+panel()+'</div>';
  }
  return {render,build,change,attribution,previousDay};
})();
