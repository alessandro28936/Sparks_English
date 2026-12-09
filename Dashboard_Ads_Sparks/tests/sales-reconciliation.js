// Runs inside the built dashboard with its normal aggregate and event handlers.
const checks=[];
function check(name,ok){if(!ok)throw Error(name);checks.push(name);}
const key='CL.JU_T_D_W_TA',set='ALLS-ENG-'+key+'_12/11/26',first='2026-12-01',last='2026-12-03';
function ad(day,code,leads,booking,extra={}){
 return {...A.normalize([{'Ad set name':set,'Ad set trim':'ALLS-ENG-'+key,'Ad name':code,'Campaign name':'Test','Account Group':'Third','Ad ID':'100','Ad Set ID':'900',Brand:'English',Day:day,Leads:leads,Booking:booking,Results:8}])[0],...extra};
}
const meta=[ad(first,'A',31,0),ad('2026-12-02','A',26,2),ad(last,'A',22,0)];
const rawCsv='calendar_date,Ads Center,Adset Name,ad_name,Bookings by Chat Date,Bookings by Booking Date,Leads\r\n'+
 ['1 Dec 2026,0-UNSPEC,'+key+',A,65,0,31','2 Dec 2026,0-UNSPEC,'+key+',A,65,2,26',
  '3 Dec 2026,0-UNSPEC,'+key+',A,65,0,22','3 Dec 2026,0-UNSPEC,'+key+',"code, K",0,0,1',
  '3 Dec 2026,0-UNSPEC,'+key+',IAFBEOG_110 06:35,0,0,1','3 Dec 2026,0-UNSPEC,UNSPEC,A,0,0,125'].join('\r\n');
const csv=SalesReconciliation.fromCSV(rawCsv,new Set([key]),first,last);
const who=ReportSummary.owner(meta[0]),result=SalesReconciliation.compare(meta,who,csv,first,last);
check('CL.JU per-day reconciliation with a known set and unlocated sales',result.length===3&&result[0].value.leads===24&&result[0].diff.leads===-2&&result[0].unlocated.length===3&&result[0].codes.find(c=>c.code==='IAFBEOG_110 06:35').records[0].line===6);
check('Booking Date, real zero and difference-only default',result[1].value.booking===2&&result[2].value.booking===0&&result.filter(d=>d.issue).length===1);
check('Repeated records count independently',SalesReconciliation.compare(meta,who,[...csv,csv[0]],first,last).at(-1).value.leads===62);
const partial=SalesReconciliation.compare([ad(first,'A',null,0)],who,csv,first,first).at(-1);
check('Unknown Leads are never treated as zero',partial.meta.leads===null&&partial.diff.leads===null&&partial.diff.booking===0);
const other=ad(first,'A',10,0,{campaign:'Another campaign',raw:{...meta[0].raw,'Ad Set ID':'901'}});
const shared=SalesReconciliation.compare([...meta,other],who,csv,first,last).at(-1);
check('Same-day overlapping ad sets remain unassigned without an ID',shared.conflicts.length===1&&shared.diff.leads===null&&shared.value.leads===null);
const explicit=SalesReconciliation.compare([...meta,other],who,csv.map(r=>({...r,setId:'900'})),first,last).at(-1);
check('Explicit ID resolves a collision',explicit.diff.leads===0&&!explicit.conflicts.length);
const slsa=ad(first,'A',100,55,{brand:'SLSA'});
check('English and SLSA stay separate',SalesReconciliation.compare([...meta,slsa],who,csv,first,last).at(-1).meta.leads===31);
const bad=rawCsv.replace('0,31','0,invalid');
let rejected=false;try{SalesReconciliation.fromCSV(bad,new Set([key]),first,last);}catch{rejected=true;}
check('Invalid counts do not silently become zero',rejected);
const noisyCsv=rawCsv+'\r\n2 Dec 2026,,Pesan promo '+key+',A,0,0,1';
const noisy=SalesReconciliation.compare(meta,who,SalesReconciliation.fromCSV(noisyCsv,new Set([key]),first,last),first,last)[1];
check('Pasted sales message is reviewable without inflating the ad set',noisy.issue&&noisy.diff.leads===0&&noisy.value.leads===26&&noisy.suggestions.length===1&&noisy.suggestions[0].leads===1);
// Exercise navigation, the check button, the default collapsed table and expanded detail.
view='issues';rows=meta;selected=meta;loaded=true;
$('startFilter').value=first;$('endFilter').value=last;
$('viewContent').innerHTML=renderIssueDesk();
let requests=0;
jsonp=async(tab,query)=>{
 if(query==='select * limit 1')return [{calendar_date:'', 'Ads Center':'','Adset Name':'','ad_name':'','Cleaned Adset Name':''}];
 check('Reads only requested dates on demand',tab==='Copy of Daily Report'&&query.includes(first)&&query.includes(last)&&query.includes(key));requests++;
 return csv.map(r=>({calendar_date:r.day,'Ads Center':r.center,'Adset Name':r.set,ad_name:r.code,'Bookings by Booking Date':r.booking,Leads:r.leads}));
};
check('No background fetch on entry',requests===0);
$('salesRun').click();await new Promise(resolve=>setTimeout(resolve,0));
check('Only the differing day appears at first',requests===1&&document.querySelectorAll('[data-sales-day]').length===1);
document.querySelector('[data-sales-day]').click();
check('Detail shows unmatched code and UNSPEC separately',$('salesDay0').textContent.includes('IAFBEOG_110 06:35')&&$('salesDay0').textContent.includes('Lokasi belum diketahui')&&!$('salesDay0').hidden);
document.querySelector('[data-sales-all]').click();
check('All days can be inspected',document.querySelectorAll('[data-sales-day]').length===3);
const withClean='calendar_date,Ads Center,Adset Name,ad_name,Bookings by Booking Date,Leads,Cleaned Adset Name\n'+
 ['2026-12-02,,Promo text,A,0,1,'+key,'2026-12-02,,'+key+',A,2,26,#N/A','2026-12-02,,'+key+',A,2,30,OTHER_T_D_W'].join('\n');
const official=SalesReconciliation.fromCSV(withClean,new Set([key]),first,last);
check('Uses the sales correction, falls back on lookup errors and excludes a correction to another ad set',official.length===2&&official.every(r=>!r.suspect)&&official.reduce((s,r)=>s+r.leads,0)===27);
return checks;
