// The assignment register lives in Knowledge. Keys are text, including Meta IDs.
let assignmentsIndex=null,assignmentsError='',assignmentListMode='pending',assignmentArea='all';
const assignmentUrl=range=>'https://docs.google.com/spreadsheets/d/'+SHEET+'/edit#gid=360495966&range='+encodeURIComponent(range);
const assignmentNameKey=r=>[r.brand,r.account||'Unknown','name:'+r.campaign,r.adset.replace(/ +/g,' ')].join('|');
function exactSetId(value){
  if(typeof value==='number'&&!Number.isSafeInteger(value))return '';
  return String(value??'').trim();
}
function buildAssignmentIndex(register,source){
  const saved=new Map(),catalog=new Map(),byName=new Map(),byRow=new WeakMap(),centers=new Map(),ownerIds=new Map();
  for(const [pic,entry] of Object.entries(PIC_ASSIGNMENTS))ownerIds.set(entry.label,pic);
  let lastRow=1;
  function remember(name,key){
    if(!byName.has(name))byName.set(name,new Set());
    byName.get(name).add(key);
  }
  for(const item of register){
    const key=item['Assignment key'],row=Number(item['Sheet row']);
    if(key&&Number.isInteger(row)&&row>=2){
      lastRow=Math.max(row,lastRow);
      const entry=saved.get(key)||{rows:[],pic:null};
      entry.rows.push(row);
      entry.pic=entry.rows.length===1?ownerIds.get(item.PIC)||null:null;
      saved.set(key,entry);
    }
    const available=item['Available assignment key'];
    if(available&&item['Source ad set']){
      const r={brand:item['Source brand'],account:item['Source account'],campaign:item['Source campaign']||'',adset:item['Source ad set']};
      remember(assignmentNameKey(r),available);
    }
  }
  for(const r of source){
    const id=exactSetId(r.raw?.['Ad Set ID']);
    if(id)remember(assignmentNameKey(r),[r.brand,r.account||'Unknown','id:'+id].join('|'));
  }
  for(const r of source){
    const name=assignmentNameKey(r),id=exactSetId(r.raw?.['Ad Set ID']);
    const candidates=byName.get(name),ids=candidates?[...candidates].filter(k=>k.startsWith((r.brand+'|'+(r.account||'Unknown')+'|id:'))):[];
    const unresolved=!id&&ids.length>1;
    const key=id?[r.brand,r.account||'Unknown','id:'+id].join('|'):ids.length===1?ids[0]:name;
    let entry=catalog.get(key);
    if(!entry){
      // An older name-only assignment can follow a single proven ID when an export gains IDs.
      const record=unresolved?null:saved.get(key)||(ids.length===1?saved.get(name):null);
      entry={key,record,pic:record?.pic||null,unresolved,area:isPreheat(r)?'canvas':'centers',r,first:r.day,last:r.day};
      catalog.set(key,entry);
    }
    if(r.day&&(!entry.first||r.day<entry.first))entry.first=r.day;
    if(r.day&&(!entry.last||r.day>=entry.last)){entry.last=r.day;entry.r=r;}
    byRow.set(r,entry);
  }
  for(const entry of catalog.values()){
    entry.campaignOwner=campaignPic(entry.r);
    entry.pic=entry.campaignOwner||entry.record?.pic||null;
    entry.area=isPreheat(entry.r)?'canvas':'centers';
  }
  for(const r of source){
    const entry=byRow.get(r);
    if(entry.pic&&!isPreheat(r)){
      if(!centers.has(entry.pic))centers.set(entry.pic,new Set());
      centers.get(entry.pic).add(r.center);
    }
  }
  return {catalog,byRow,centers,nextRow:lastRow+1,pending:[...catalog.values()].filter(e=>!e.pic).length};
}
function renderAssignmentQueue(){
  if(assignmentsError||!assignmentsIndex)return '<section class="card card-body"><h2>Assignment register unavailable</h2><p>Periksa akses tab Knowledge lalu klik Sinkronkan.</p></section>';
  const idx=assignmentsIndex;
  const all=[...idx.catalog.values()];
  const fresh=e=>!e.campaignOwner&&!e.record&&!e.unresolved;
  const items=all.filter(e=>(assignmentListMode==='all'||(assignmentListMode==='new'?fresh(e):!e.pic))&&(assignmentArea==='all'||e.area===assignmentArea))
    .sort((a,b)=>(b.first||'').localeCompare(a.first||'')||a.r.adset.localeCompare(b.r.adset));
  const control=(key,value,label,current)=>'<button data-'+key+'="'+value+'" aria-pressed="'+(value===current)+'" class="'+(value===current?'selected':'')+'">'+label+'</button>';
  const controls='<div class="section-heading"><div class="scope-switch">'+control('assignment-mode','pending','Needs PIC · '+idx.pending,assignmentListMode)+control('assignment-mode','new','New · '+all.filter(fresh).length,assignmentListMode)+control('assignment-mode','all','All ad sets',assignmentListMode)+'</div><div class="scope-switch">'+[['all','All'],['centers','Centers'],['canvas','Canvas']].map(([k,v])=>control('assignment-area',k,v,assignmentArea)).join('')+'</div></div>';
  const link=(range,title)=>'<a class="text-button" target="_blank" rel="noopener" href="'+assignmentUrl(range)+'">'+title+' ↗</a>';
  const action=e=>{
    if(e.campaignOwner)return 'Assigned by campaign';
    if(e.unresolved)return 'Periksa Ad Set ID pada export Meta untuk memisahkan nama yang sama.';
    if(e.record?.rows.length>1)return 'Kunci tercatat dua kali. Sisakan satu penugasan aktif di '+e.record.rows.map(n=>link('P'+n+':Q'+n,'baris '+n)).join(', ')+'.';
    if(e.record)return link('Q'+e.record.rows[0],e.pic?'Change PIC':'Assign PIC');
    return '<details class="ops-help"><summary>Assign PIC</summary><p>Salin kunci, tempel di kolom P pada baris kosong di Knowledge, lalu pilih PIC di Q pada baris yang sama.</p><code>'+esc(e.key)+'</code> <button class="text-button" data-assignment-copy="'+esc(e.key)+'">Copy key</button> '+link('P'+idx.nextRow+':Q'+idx.nextRow,'Open Knowledge')+'</details>';
  };
  return controls+'<p class="mini-note">Semua brand dan akun. Pilih PIC di Knowledge lalu klik Sinkronkan. Periksa baris kosong sebelum menambahkan penugasan.</p><section class="card"><div class="table-wrap"><table><thead><tr><th>Ad set / campaign</th><th>Center / Canvas</th><th>Brand / account</th><th>First seen</th><th>PIC</th><th>Action</th></tr></thead><tbody>'+items.map(e=>'<tr><td><b>'+esc(e.r.adset)+'</b><small>'+esc(e.r.campaign)+'</small></td><td>'+esc(e.area==='canvas'?'Canvas':e.r.center)+'</td><td>'+esc(e.r.brand)+' · '+esc(e.r.account)+'</td><td>'+esc(e.first||'—')+'</td><td>'+esc(PIC_ASSIGNMENTS[e.pic]?.label||'Needs PIC')+'</td><td>'+action(e)+'</td></tr>').join('')+(items.length?'':'<tr><td colspan="6">No ad sets in this selection.</td></tr>')+'</tbody></table></div></section>';
}
