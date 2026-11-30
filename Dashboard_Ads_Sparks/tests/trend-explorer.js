(() => {
  const checks=[];
  function check(name,ok){if(!ok)throw Error(name);checks.push(name);}
  const sample=A.normalize([{'Ad set name':'BHI_T_M_W','Ad name':'test','Amount spent (IDR)':300,'Campaign name':'Campaign','Result type':'Messages',Results:10,Leads:5,Booking:1}])[0];
  function data(day,center,spend,results,leads,booking){return {...sample,day,center,adset:center+'_T_M_W',spend,results,leads,booking};}
  const history=[data('2026-11-01','BHI',100,10,5,1),data('2026-11-01','TCT',800,50,40,10)];
  const current=[data('2026-11-02','BHI',120,10,6,1),data('2026-11-02','TCT',600,50,30,6)];
  const compare=(cur=current,prev=history)=>TrendExplorer.build(A.periodGroups(cur,'daily','2026-11-02','2026-11-02'),prev,'daily').all;
  const p=compare();
  for(const {key} of TREND_METRICS){
    const delta=TrendExplorer.change(p,key);
    check('Comparable '+key,delta.valid);
    for(const group of ['center','campaign','adset']){
      const result=TrendExplorer.attribution(p,key,group);
      const sum=result.rows.reduce((n,r)=>n+r.impact,0);
      check(key+' reconciles by '+group,!result.reason&&Math.abs(sum-delta.diff)<1e-7);
    }
  }
  check('Weighted CPL',p.now.cpl===720/36);
  check('Conversion change in pp',TrendExplorer.change(p,'leadRate').text==='−15 pp');
  check('Higher CPB is worse',TrendExplorer.change(p,'cpb').tone==='bad');
  check('Missing outcomes unscored',!TrendExplorer.change(compare([{...current[0],leads:null}]),'leads').valid);
  check('Recorded zero',TrendExplorer.change(compare([{...current[0],booking:0}]),'booking').valid);
  check('Zero denominator',!TrendExplorer.change(compare([{...current[0],booking:0}]),'cpb').valid);
  check('Attribution anomaly',TrendExplorer.change(compare([{...current[0],leads:11}]),'leadRate').tone==='warning');
  check('Different result types',!TrendExplorer.change(compare(current,[{...history[0],resultType:'Sales'}]),'cpr').valid);
  check('No previous dates',!TrendExplorer.change(compare(current,[]),'results').valid);
  check('Daily range shifted as one block',TrendExplorer.previousDay('2026-11-20','daily',7,1)==='2026-11-13');
  check('Partial week compares same weekday',TrendExplorer.previousDay('2026-11-20','weekly',3,1)==='2026-11-13');
  check('Leap year matched dates',TrendExplorer.previousDay('2028-03-29','monthly',31,1)==='2028-02-29'&&TrendExplorer.previousDay('2028-03-30','monthly',31,1)===null);
  const host=document.querySelector('#trendExplorer');
  if(host){
    for(const m of TREND_METRICS){
      host.querySelector('[data-tx-key="'+m.key+'"]').click();
      check('Select '+m.key,host.querySelector('.tx-chart h3').textContent===m.label);
    }
    const toggle=()=>host.querySelector('#txPrevious').click();
    toggle();check('Hide comparison',!host.querySelector('.tx-legend .tx-prev'));toggle();
    host.querySelector('[data-tx-key="cpl"]').click();
    check('CPL target shown',!!host.querySelector('.tx-line.tx-t'));
    const hit=host.querySelector('.tx-hit');
    hit.focus();check('Accessible point detail',!host.querySelector('.tx-tip').hidden&&host.querySelector('.tx-tip').textContent.includes('Previous'));
    host.querySelector('[data-tx-key="leads"]').click();
  }
  const savedIndex=reportSummaryIndex;
  try{
    const a={...current[0],ad:'A',adCode:'SAME',leads:null,booking:null},b={...a,ad:'B'};
    reportSummaryIndex=ReportSummary.index([a,b],[{tier:'legacy',key:ReportSummary.rawKey(a),leads:3,booking:1}]);
    check('Shared report counted once across two ads',compare([a,b]).now.leads===3);
    check('Shared outcomes withheld at individual ad scope',!TrendExplorer.change(compare([a]),'leads').valid);
  }finally{reportSummaryIndex=savedIndex;}
  const renamed={...current[0],day:'2026-10-23',brand:'English',account:'Main',center:'CBN',adset:'CBN_T_M_W_1/5/26',adCode:'IAFSCNG_46',
    raw:{'Report Key':'English|2026-10-23|CBN_T_M_W|IAFSCNG_46','Ad ID':'120249097142890027','Account ID':'test-account'}};
  const verified=applyVerifiedOutcomeAliases([renamed],[{tier:'legacy',key:'English|2026-10-23|CBN_T_M_W|IAFPC_10',leads:1,booking:0}]);
  check('Verified CBN rename resolves to the Meta ID',verified.some(r=>r.tier==='id'&&r.leads===1&&r.booking===0));
  return checks;
})()
