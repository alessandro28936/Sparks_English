const SalesReconciliation=(()=>{
 const sourceHeaders=['calendar_date','Ads Center','Adset Name','ad_name','Bookings by Booking Date','Leads'];
 const metrics=['leads','booking'];
 const norm=v=>String(v??'').trim().toUpperCase();
 const setKey=v=>norm(v).replace(/(?:[_\s]+)\d{1,2}\/\d{1,2}\/\d{2,4}$/,'').trim().replace(/^ALLS-ENG-(?=.*(?:^|_)TA(?:_|$))/,'');
 const metaKey=r=>setKey(r.raw?.['Ad set trim']||r.adset);
 const owner=r=>ReportSummary.owner(r);
 const unspecified=v=>!norm(v)||/^(?:0[-_ ]*)?(?:UNSPEC|UNSEPC)$/.test(norm(v));
 let chosen='',source='copy',file=null,current=null,onlyIssues=true;
 function readDay(v){
  if(typeof v==='number'||/^\d{5}$/.test(String(v)))return new Date(Date.UTC(1899,11,30)+Number(v)*86400000).toISOString().slice(0,10);
  const text=String(v??'').trim(),month=text.match(/^(\d{1,2})[ -]([a-z]+)[ -](\d{4})$/i);
  if(month){
   const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
   const short=month[2].toLowerCase().slice(0,3),index=months.indexOf(({mei:'may',agu:'aug',okt:'oct',des:'dec'})[short]||short);
   if(index>=0)return month[3]+'-'+String(index+1).padStart(2,'0')+'-'+month[1].padStart(2,'0');
  }
  if(/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(text))throw Error('Format tanggal CSV ambigu. Gunakan yyyy-mm-dd atau d MMM yyyy saat mengekspor RAW_DAILY.');
  return A.date(text);
 }
 function count(v){
  if(v==null||v==='')return 0;
  const text=String(v).trim(),n=/^\d{1,3}([.,])\d{3}(?:\1\d{3})*$/.test(text)?Number(text.replace(/[.,]/g,'')):Number(text);
  if(!Number.isSafeInteger(n)||n<0)throw Error('Jumlah Leads atau Booking tidak valid: '+text);
  return n;
 }
 function reportSet(rawValue,keys,cleaned){
  const clean=String(cleaned??'').trim();
  const value=clean&&!/^(?:#.*|[-–—]|n\/a|null|none)$/i.test(clean)?clean:rawValue;
  const exact=setKey(value);
  if(keys.has(exact)&&!unspecified(exact))return {set:exact};
  // A valid tag embedded in a message is evidence for review only.
  const words=norm(value).split(/\s+/);
  if(words.length>1){
   const tags=words.map(w=>setKey(w.replace(/^[(:\[]+|[.,;:)\]]+$/g,''))).filter(k=>keys.has(k)&&!unspecified(k));
   if(tags.length)return {set:tags[0],suspect:true};
  }
  return null;
 }
 function salesRow(obj,day,line,match){
  return {day,line,...match,code:String(obj.ad_name??'').trim(),center:String(obj['Ads Center']??'').trim(),
   account:norm(obj['Account Group']),accountId:String(obj['Account ID']??'').trim(),setId:String(obj['Ad Set ID']??'').trim(),
   leads:count(obj.Leads),booking:count(obj['Bookings by Booking Date'])};
 }
 function fromCSV(text,keys,from,to){
  text=text.replace(/^\uFEFF/,'');
  const delimiter=text.split(/\r?\n/,1)[0].includes(';')?';':',';
  let headers=null,field='',cells=[],quoted=false,line=1,startLine=1;
  const found=[];
  function record(){
   cells.push(field);field='';
   if(!headers){headers=cells.map(v=>v.trim());for(const h of sourceHeaders)if(headers.indexOf(h)<0||headers.indexOf(h)!==headers.lastIndexOf(h))throw Error('Kolom CSV RAW_DAILY perlu diperiksa: '+h);}
   else if(cells.some(v=>v.trim())){
    const at=h=>cells[headers.indexOf(h)];
    const match=reportSet(at('Adset Name'),keys,at('Cleaned Adset Name'));
    if(match){
     const day=readDay(at('calendar_date'));if(!day)throw Error('Tanggal tidak terbaca pada baris CSV '+startLine+'.');
     if(day>=from&&day<=to){
      if(cells.length!==headers.length)throw Error('Jumlah kolom berubah pada baris CSV '+startLine+'.');
      found.push(salesRow(Object.fromEntries(headers.map((h,i)=>[h,cells[i]])),day,startLine,match));
     }
    }
   }
   cells=[];startLine=line+1;
  }
  for(let i=0;i<text.length;i++){
   const c=text[i];
   if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
   else if(c===delimiter&&!quoted){cells.push(field);field='';}
   else if((c==='\r'||c==='\n')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;record();line++;}
   else{field+=c;if(c==='\n')line++;}
  }
  if(quoted)throw Error('Ada tanda kutip CSV yang belum ditutup.');
  if(field||cells.length||!headers)record();
  return found;
 }
 function aliasRows(r){
  return verifiedOutcomeAliases.filter(a=>a.adId&&a.adId===String(r.raw?.['Ad ID']||'')&&a.brand===r.brand&&a.account===r.account&&a.center===r.center&&norm(a.adset).replace(/\s/g,'')===norm(r.adset).replace(/\s/g,'')&&r.day>=a.start&&r.day<=a.end);
 }
 function group(list,key){
  const map=new Map();for(const item of list){const k=key(item);if(!map.has(k))map.set(k,[]);map.get(k).push(item);}return map;
 }
 function dashboardValues(items){
  if(!items.length)return {leads:null,booking:null,partial:false};
  const s=summaryAggregate(items);
  return {leads:s.leadRows===s.rows?s.leads:null,booking:s.bookingRows===s.rows?s.booking:null,partial:s.leadRows<s.rows||s.bookingRows<s.rows};
 }
 function salesValues(list){
  return list.length?{leads:list.reduce((n,r)=>n+r.leads,0),booking:list.reduce((n,r)=>n+r.booking,0)}:{leads:null,booking:null};
 }
 function compare(all,selectedOwner,sales,from,to){
  const inPeriod=all.filter(r=>r.brand==='English'&&r.day>=from&&r.day<=to);
  const ours=inPeriod.filter(r=>owner(r)===selectedOwner),byDay=group(ours,r=>r.day);
  const aliases=new Map(),candidates=new Map(),keyOwners=new Map();
  function index(key,r,code=''){
   const scoped=JSON.stringify([r.day,key]);
   if(!candidates.has(scoped))candidates.set(scoped,[]);candidates.get(scoped).push({r,code});
   if(!keyOwners.has(key))keyOwners.set(key,new Map());keyOwners.get(key).set(owner(r),r);
  }
  for(const r of inPeriod){
   index(metaKey(r),r);
   for(const member of r.combinedMembers||[r])for(const a of aliasRows(member)){
    if(a.oldAdset&&setKey(a.oldAdset)!==metaKey(r))index(setKey(a.oldAdset),r,norm(a.oldCode||member.adCode));
    if(owner(r)===selectedOwner&&a.oldCode&&member.verifiedReportAlias===a.oldCode)aliases.set(JSON.stringify([r.day,norm(a.oldCode)]),norm(member.adCode));
   }
  }
  const attributed=new Map(),ambiguous=new Map(),suspects=new Map();
  for(const s of sales){
   const sameDay=candidates.get(JSON.stringify([s.day,s.set]));
   const options=sameDay?sameDay.filter(x=>!x.code||x.code===norm(s.code)).map(x=>x.r):[...(keyOwners.get(s.set)?.values()||[])];
   const matches=options.filter(r=>(!s.account||norm(r.account)===s.account)&&(!s.accountId||String(r.raw?.['Account ID']||'')===s.accountId)&&(!s.setId||String(r.raw?.['Ad Set ID']||'')===s.setId));
   const owners=new Set(matches.map(owner));
   if(!owners.has(selectedOwner))continue;
   const bucket=s.suspect?suspects:owners.size===1?attributed:ambiguous;
   if(!bucket.has(s.day))bucket.set(s.day,[]);bucket.get(s.day).push(s);
  }
  return [...new Set([...byDay.keys(),...attributed.keys(),...ambiguous.keys(),...suspects.keys()])].sort().reverse().map(day=>{
   const items=byDay.get(day)||[],report=attributed.get(day)||[],conflicts=ambiguous.get(day)||[],suggestions=suspects.get(day)||[];
   const meta=dashboardValues(items),value=salesValues(report);
   const adReports=group(report,r=>aliases.get(JSON.stringify([day,norm(r.code)]))||norm(r.code)),ads=group(items,r=>norm(r.adCode));
   const codes=[...new Set([...adReports.keys(),...ads.keys()])].sort().map(code=>{
    const records=adReports.get(code)||[],members=ads.get(code)||[],s=salesValues(records),d=dashboardValues(members);
    const reason=!members.length?'Hanya di laporan sales':!records.length?'Tanpa baris sales':d.partial?'Atribusi belum lengkap':metrics.some(k=>s[k]!==d[k])?'Angka berbeda':'Sesuai';
    const issue=reason!=='Sesuai'&&(d.partial||metrics.some(k=>s[k]!==d[k]&&(s[k]>0||d[k]>0)));
    return {code,records,s,d,reason,issue};
   });
   const diff=Object.fromEntries(metrics.map(k=>[k,!conflicts.length&&value[k]!=null&&meta[k]!=null?meta[k]-value[k]:null]));
   const issue=!!(conflicts.length||suggestions.length)||metrics.some(k=>diff[k]!==0)||codes.some(c=>c.issue);
   return {day,meta,value,diff,codes,conflicts,suggestions,unlocated:report.filter(r=>unspecified(r.center)),issue};
  });
 }
 const num=n=>n==null?'—':integer(n);
 const change=n=>n==null?'—':(n>0?'+':'')+num(n);
 function details(d){
  const un=salesValues(d.unlocated),unlocated=d.unlocated.length?'<p>Lokasi belum diketahui (UNSPEC) dalam ad set ini: '+num(un.leads)+' Leads · '+num(un.booking)+' Booking.</p>':'';
  const conflicts=d.conflicts.length?'<p>'+d.conflicts.length+' baris sales cocok ke beberapa ad set. Periksa akun atau Ad Set ID sebelum mengatribusikan '+esc([...new Set(d.conflicts.map(r=>r.code))].join(', '))+'.</p>':'';
  const suggestions=d.suggestions.map(r=>'<p><strong>Periksa nama ad set di kolom C.</strong> Kode '+esc(r.code)+' memiliki '+num(r.leads)+' Leads / '+num(r.booking)+' Booking'+(r.line?' pada baris CSV '+r.line:'')+'. Tag ad set bercampur dengan teks lain. Angka ini menunggu konfirmasi sales.</p>').join('');
  const codes=[...d.codes].sort((a,b)=>Number(b.issue)-Number(a.issue));
  return suggestions+conflicts+unlocated+'<ul class="sales-codes">'+codes.map(c=>{
   const lines=c.records.filter(r=>r.line).map(r=>r.line).join(', '),names=[...new Set(c.records.map(r=>r.code).filter(v=>norm(v)!==c.code))];
   return '<li><strong>'+esc(c.code||'(kode kosong)')+'</strong><span>'+esc(c.reason)+'</span><span>Sales '+num(c.s.leads)+' / '+num(c.s.booking)+' · Dashboard '+num(c.d.leads)+' / '+num(c.d.booking)+'</span>'+(lines||names.length?'<small>'+esc([names.join(', '),lines?'Baris CSV '+lines:''].filter(Boolean).join(' · '))+'</small>':'')+'</li>';
  }).join('')+'</ul><p>Urutan angka per kode: Leads / Booking. Cocokkan kode dan tanggal di laporan sales dan Raw Data.</p>'+issueSheet(531288135,'Copy of Daily Report')+' · '+issueSheet(1162805758,'Raw Data');
 }
 function output(){
  if(!current)return '';
  if(current.pending)return '<p role="status">Membandingkan data per tanggal…</p>';
  if(current.error)return '<p role="alert">'+esc(current.error)+'</p>';
  const entries=current.data,issues=entries.filter(d=>d.issue),visible=onlyIssues?issues:entries;
  return '<div class="sales-result-head"><strong role="status">'+(entries.length?issues.length+' dari '+entries.length+' tanggal perlu diperiksa.':'Belum ada data pada rentang ini.')+'</strong><label><input type="checkbox" data-sales-all '+(!onlyIssues?'checked':'')+'> Tampilkan semua tanggal</label></div>'+(!visible.length?'':'<div class="table-wrap sales-compare"><table><thead><tr><th rowspan="2">Tanggal</th><th colspan="3">Leads</th><th colspan="3">Booking</th></tr><tr>'+['Sales','Dashboard','Selisih','Sales','Dashboard','Selisih'].map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+visible.map((d,i)=>'<tr><th><button type="button" class="text-button" data-sales-day="'+i+'" aria-expanded="false" aria-controls="salesDay'+i+'">'+esc(prettyDate(d.day))+' ▾</button></th>'+metrics.map(k=>'<td>'+num(d.value[k])+'</td><td>'+num(d.meta[k])+'</td><td class="'+(d.diff[k]?'sales-difference':'')+'">'+change(d.diff[k])+'</td>').join('')+'</tr><tr hidden id="salesDay'+i+'"><td colspan="7"></td></tr>').join('')+'</tbody></table></div><small>Selisih = Dashboard − Sales. Tanda — berarti data belum bisa dibandingkan.</small>');
 }
 function panel(){
  const available=group(selected.filter(r=>r.brand==='English'),owner),options=[...available].sort((a,b)=>a[1][0].adset.localeCompare(b[1][0].adset));
  if(!available.has(chosen))chosen=options[0]?.[0]||'';
  if(current&&(current.rows!==rows||current.owner!==chosen||current.from!==$('startFilter').value||current.to!==$('endFilter').value))current=null;
  return '<section class="card issue-desk-card" aria-labelledby="sales-recon-title"><h2 id="sales-recon-title">Cek selisih</h2><p class="issue-desk-note">Sparks English · Semua ad dalam ad set · Booking by Booking Date</p>'+(!chosen?'<p>Belum ada ad set Sparks English pada filter ini.</p>':'<div class="sales-controls"><label>Ad set<select id="salesSet">'+options.map(([k,[r]])=>'<option value="'+esc(k)+'" '+(k===chosen?'selected':'')+'>'+esc(r.adset+' · '+r.account+' · '+r.campaign)+'</option>').join('')+'</select></label><label>Sumber sales<select id="salesSource"><option value="copy">Copy of Daily Report</option><option value="csv" '+(source==='csv'?'selected':'')+'>CSV RAW_DAILY supervisor</option></select></label>'+(source==='csv'?'<label>CSV supervisor'+(file?' · '+esc(file.name):'')+'<input type="file" id="salesFile" accept=".csv,text/csv"></label>':'')+'<button type="button" class="button primary" id="salesRun">Cek selisih</button></div><div id="salesOutput">'+output()+'</div>')+'</section>';
 }
 async function run(){
  if(current?.pending)return;
  const from=$('startFilter').value,to=$('endFilter').value,ref={rows,owner:chosen,from,to,pending:true};current=ref;
  const paint=()=>{if(current!==ref||!$('salesOutput'))return;$('salesRun').disabled=ref.pending;$('salesOutput').setAttribute('aria-busy',String(ref.pending));$('salesOutput').innerHTML=output();};
  paint();
  try{
   if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to)||from>to)throw Error('Periksa rentang tanggal dashboard.');
   const items=rows.filter(r=>r.brand==='English'&&r.day>=from&&r.day<=to&&owner(r)===chosen);
   const keys=new Set(items.map(metaKey));for(const r of items)for(const m of r.combinedMembers||[r])for(const a of aliasRows(m))if(a.oldAdset)keys.add(setKey(a.oldAdset));
   let sales;
   if(source==='csv'){
    if(!file)throw Error('Pilih CSV dari tab RAW_DAILY supervisor.');
    sales=fromCSV(await file.text(),keys,from,to);
   }else{
    const terms=[...keys].map(key=>key.match(/^[A-Z0-9._-]+/)?.[0]||'');
    const sample=await jsonp('Copy of Daily Report','select * limit 1');
    const cols=Object.keys(sample[0]||{}),index=cols.indexOf('Cleaned Adset Name');
    const letter=index=>index<26?String.fromCharCode(65+index):'A'+String.fromCharCode(65+index-26);
    const searchCols=['C'];if(index>=0)searchCols.push(letter(index));
    const where=terms.length&&terms.every(Boolean)?' and ('+searchCols.flatMap(c=>[...new Set(terms)].map(v=>"upper("+c+") contains '"+v+"'")).join(' or ')+')':'';
    const data=await jsonp('Copy of Daily Report',"select * where A >= date '"+from+"' and A <= date '"+to+"'"+where+' options no_format');
    if(data.length&&sourceHeaders.some(h=>!Object.hasOwn(data[0],h)))throw Error('Periksa kolom tanggal, ad set, Leads dan Booking pada Copy of Daily Report.');
    sales=[];for(const obj of data){const match=reportSet(obj['Adset Name'],keys,obj['Cleaned Adset Name']);if(match)sales.push(salesRow(obj,readDay(obj.calendar_date),null,match));}
   }
   if(current===ref)ref.data=compare(ref.rows,ref.owner,sales,from,to);
  }catch(e){ref.error=e.message;}finally{ref.pending=false;paint();}
 }
 document.addEventListener('change',e=>{
  if(e.target.id==='salesSet'){chosen=e.target.value;current=null;$('salesRun').disabled=false;$('salesOutput').removeAttribute('aria-busy');$('salesOutput').replaceChildren();}
  if(e.target.id==='salesSource'){source=e.target.value;file=null;current=null;render();}
  if(e.target.id==='salesFile'){file=e.target.files[0]||null;current=null;$('salesRun').disabled=false;$('salesOutput').removeAttribute('aria-busy');$('salesOutput').replaceChildren();}
  if(e.target.hasAttribute('data-sales-all')){onlyIssues=!e.target.checked;$('salesOutput').innerHTML=output();}
 });
 document.addEventListener('click',e=>{
  if(e.target.closest('#salesRun'))void run();
  const button=e.target.closest('[data-sales-day]');if(!button||!current?.data)return;
  const row=$(button.getAttribute('aria-controls')),open=row.hidden;
  if(open){const entries=onlyIssues?current.data.filter(d=>d.issue):current.data;row.cells[0].innerHTML=details(entries[Number(button.dataset.salesDay)]);}
  row.hidden=!open;button.setAttribute('aria-expanded',String(open));
 });
 return {panel,compare,fromCSV};
})();
