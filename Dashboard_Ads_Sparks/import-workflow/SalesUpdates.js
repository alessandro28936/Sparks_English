/* Bound to Centers. Read the English sales source using the spreadsheet user's access. */
const SALES_BOOK_ID='19GgKxRqLkWn1zXNtXZlFPx2IgJ1JTQYViXakwKciEWg';
function cleanReportFormula_(formula,letter){
 const raw="'Copy of Daily Report'!C2:C",clean="'Copy of Daily Report'!"+letter+"2:"+letter;
 const prefix='=LET(salesAdset,';
 if(formula.startsWith(prefix)&&(formula.includes(clean)||formula.includes("'Copy of Daily Report'!AA2:AA")))return formula;
 if(!/^=(?:IFERROR\()?QUERY\(ARRAYFORMULA\(/i.test(formula)||!formula.includes(raw)||!formula.includes("'Copy of Daily Report'!O2:O")||!formula.includes("'Copy of Daily Report'!L2:L"))throw Error('Formula Report Totals tidak dikenali. Periksa A2 dan M2.');
 const value='TRIM('+clean+')',invalid='REGEXMATCH('+value+', "(?i)^($|[-–—]|#.*|n/a|null|none)$")';
 return prefix+'ARRAYFORMULA(IFERROR(IF('+invalid+','+raw+','+value+'),'+raw+')),'+formula.slice(1).split(raw).join('salesAdset')+')';
}
function enableCleanSalesNames(){
 const ss=book(),ui=SpreadsheetApp.getUi();
 if(ui.alert('Gunakan Cleaned Adset Name','Hitung ulang laporan Sparks English untuk semua tanggal menggunakan nama bersih yang tersedia di Copy of Daily Report. Nama asli tetap di kolom C.',ui.ButtonSet.YES_NO)!==ui.Button.YES)return;
 const lock=LockService.getDocumentLock();if(!lock.tryLock(1000))throw Error('Importer sedang berjalan. Coba lagi setelah selesai.');
 try{
  const sheet=ss.getSheetByName(DAILY_TAB),report=ss.getSheetByName('Report Totals');
  const headers=sheet.getRange(1,1,1,sheet.getLastColumn()).getValues()[0],i=headers.indexOf(DAILY_CLEAN);
  if(![19,24].includes(i)||headers.lastIndexOf(DAILY_CLEAN)!==i)throw Error('Periksa header Cleaned Adset Name di '+DAILY_TAB+'.');
  const targets=['A2','M2'].map(a=>report.getRange(a)),before=targets.map(t=>t.getFormula());
  const after=before.map(f=>cleanReportFormula_(f,String.fromCharCode(65+i))),written=[];
  try{targets.forEach((t,j)=>{if(after[j]!==before[j]){t.setFormula(after[j]);written.push(j);}});SpreadsheetApp.flush();}
  catch(error){for(const j of written)targets[j].setFormula(before[j]);SpreadsheetApp.flush();throw error;}
  ss.toast('Pencocokan menggunakan Cleaned Adset Name. Sinkronkan dashboard setelah perhitungan sheet selesai.');
 }finally{lock.releaseLock();}
}
function salesDigest_(data){
 return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(data)));
}
function salesTargetFingerprint_(old,plan){
 const entries=[];
 for(const row of old.slice(1)){
  if(!dailyDataRow_(row))continue;
  const day=dateKey(row[0]);
  if(plan.salesDays.has(day))entries.push([day,...row.slice(1,17),...row.slice(26,31),plan.hasClean?cleanSalesName_(row[old[0].indexOf(DAILY_CLEAN)]):'']);
 }
 return salesDigest_(entries);
}
function readSalesUpdates_(sheet,start,end){
 if(!sheet)throw Error('Tab RAW_DAILY tidak ditemukan di spreadsheet supervisor.');
 const header=sheet.getRange(1,1,1,sheet.getLastColumn()).getValues()[0].map(v=>String(v).trim());
 const names=DAILY_HEADERS.concat([DAILY_CLEAN,...DAILY_IDS].filter(name=>header.includes(name)));
 const columns=names.map(name=>{const i=header.indexOf(name);if(i<0||i!==header.lastIndexOf(name))throw Error('Periksa header RAW_DAILY: '+name);return i;});
 const last=sheet.getLastRow(),width=Math.max(...columns)+1,source=[names],sheetRows=[];
 if(last<2)throw Error('RAW_DAILY belum berisi data.');
 const dates=sheet.getRange(2,columns[0]+1,last-1,1).getValues();
 for(let i=0;i<dates.length;i+=4000){
  const indices=[];
  dates.slice(i,i+4000).forEach(([v],j)=>{
   if(v===''||v==null||v===DAILY_HEADERS[0])return;
   let day;try{day=dateKey(v);}catch(error){throw Error('RAW_DAILY baris '+(i+j+2)+': '+error.message);}
   if(day>=start&&day<=end)indices.push(i+j);
  });
  if(!indices.length)continue;
  const first=indices[0],block=sheet.getRange(first+2,1,indices.at(-1)-first+1,width).getValues();
  for(const index of indices){
   const row=block[index-first];
   if(dateKey(row[columns[0]])!==dateKey(dates[index][0]))throw Error('Tanggal RAW_DAILY berubah saat dibaca. Klik Preview ulang.');
   source.push(columns.map(c=>row[c]));sheetRows.push(index+2);
  }
 }
 if(!sheetRows.length)throw Error('RAW_DAILY belum memiliki baris pada rentang ini. Pilih tanggal yang sudah dilaporkan.');
 let plan;
 try{plan=prepareDaily(source,'replace',start,end,true);}
 catch(error){throw Error('RAW_DAILY: '+error.message.replace(/baris (\d+)/gi,(text,n)=>sheetRows[Number(n)-2]?'baris '+sheetRows[Number(n)-2]:text));}
 plan.origin='RAW_DAILY supervisor';
 plan.salesDays=new Set(plan.rows.map(r=>dateKey(r[0])));
 return plan;
}
function salesPreviewText_(plan,old,delta){
 const byDay=new Map();
 for(const day of [...plan.salesDays].sort())byDay.set(day,[[0,0],[0,0]]);
 function count(rows,source){for(const r of rows){if(!dailyDataRow_(r))continue;const pair=byDay.get(dateKey(r[0]))?.[source];if(pair){pair[0]+=Number(r[14]||0);pair[1]+=Number(r[11]||0);}}}
 count(old.slice(1),0);count(plan.rows,1);
 const totals=[[0,0],[0,0]],changed=[];
 for(const [day,pair] of byDay){
  for(let s=0;s<2;s++){totals[s][0]+=pair[s][0];totals[s][1]+=pair[s][1];}
  if(pair[0][0]!==pair[1][0]||pair[0][1]!==pair[1][1])changed.push(day+'   '+pair[0][0]+' → '+pair[1][0]+' Leads · '+pair[0][1]+' → '+pair[1][1]+' Booking');
 }
 const gaps=[];for(let s=serialDate(plan.start);s<=serialDate(plan.end);s++){const d=dateKey(s);if(!byDay.has(d))gaps.push(d);}
 const format=n=>n.toLocaleString('id-ID');
 return ['Sparks English · semua center dan Canvas · '+plan.start+' s.d. '+plan.end,
  'Copy of Daily Report → RAW_DAILY supervisor',
  format(totals[0][0])+' → '+format(totals[1][0])+' Leads   ·   '+format(totals[0][1])+' → '+format(totals[1][1])+' Booking (Booking Date)',
  delta.fresh.length+' baris baru · '+(delta.changes.length-delta.fresh.length)+' diperbarui · '+delta.clear.length+' baris lama dihapus',
  ...changed,...(gaps.length?['Dilewati karena belum ada baris sales: '+gaps.join(', ')]:[])].join('\n');
}
function syncSupervisorSales(start,end,confirmed,requestId){
 book();start=dateKey(start);end=dateKey(end);
 if(start<'2026-07-01'||end<start)throw Error('Pilih rentang tanggal yang valid mulai 1 Juli 2026.');
 const id=confirmed?importJobId_(requestId):Utilities.getUuid();
 if(confirmed){
  const prior=readImportJob_(id);
  if(prior){if(prior.fingerprint!==confirmed||prior.source!=='Daily Report')throw Error('Import ID tidak sesuai. Preview ulang.');return getImportStatus(id);}
 }
 let plan;
 try{
  let source;
  try{source=SpreadsheetApp.openById(SALES_BOOK_ID).getSheetByName('RAW_DAILY');}
  catch(error){throw Error('Gagal membuka spreadsheet supervisor. Periksa akses baca RAW_DAILY pada akun Google Anda. '+error.message);}
  plan=readSalesUpdates_(source,start,end);
 }catch(error){if(confirmed)return {needsPreview:true,message:error.message};throw error;}
 if(!confirmed){
  const lock=LockService.getDocumentLock();
  if(!lock.tryLock(1))throw Error('Importer sedang digunakan. Klik Preview setelah proses selesai.');
  try{
   const sheet=book().getSheetByName(DAILY_TAB);if(!sheet)throw Error(DAILY_TAB+' tidak ditemukan.');
   const window=dailyReadWindow(sheet,plan),old=window.old;
   plan=window.plan;
   const delta=dailyDelta(old,plan);
   return {requestId:id,summary:salesPreviewText_(plan,old,delta),token:plan.fingerprint+'.'+salesTargetFingerprint_(old,plan),unchanged:!delta.changes.length&&!delta.clear.length};
  }finally{lock.releaseLock();}
 }
 const parts=String(confirmed).split('.');
 if(parts.length!==2||parts[0]!==plan.fingerprint)return {needsPreview:true,message:'RAW_DAILY berubah setelah Preview. Periksa angka terbaru.'};
 plan.expectedTarget=parts[1];plan.requestId=id;plan.fingerprint=confirmed;
 try{return {done:true,state:'SUCCESS',requestId:id,message:commitDaily(plan)};}
 catch(error){if(error.code==='IMPORT_BUSY')return importBusy_(id);throw error;}
}
