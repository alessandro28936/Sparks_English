const issueSheet=(gid,label)=>'<a class="text-button" href="https://docs.google.com/spreadsheets/d/'+SHEET+'/edit#gid='+gid+'" target="_blank" rel="noopener">'+label+' ↗</a>';
function outcomeHelp(g){
  const r=g.items[0],slsa=r.brand==='SLSA',reasons=new Set(),days=[...g.days].sort();
  for(const item of g.items)for(const reason of Object.values(item.reportIssue||{}))reasons.add(reason);
  const steps=[];
  if(reportSummaryError||lastError)steps.push('Periksa waktu sinkronisasi dan status SUCCESS di Import Log. Klik Sinkronkan setelah sumber tersedia.');
  steps.push('Buka laporan sales. Cari kode '+esc(r.adCode||r.ad)+' pada tanggal berikut: '+days.map(esc).join(', ')+'. Cocokkan brand, akun, center, dan ad set.');
  if(g.items.some(item=>item.confirmedRenamed||item.publishDateConflict))steps.push('Periksa riwayat nama di Meta berdasarkan Ad ID. Cari kode lama pada tanggal sebelum perubahan. Samakan penamaan sumber hanya setelah identitas terkonfirmasi.');
  if(reasons.has('ambiguous'))steps.push('Periksa apakah dua Ad ID memakai kode yang sama dalam satu ad set. Jika sales tidak dapat memisahkannya, gunakan hasil gabungan di level ad set. Jangan menyalin angka yang sama ke kedua ad.');
  if(reasons.has('missing')||reasons.has('unmatched'))steps.push(slsa?'Periksa kode Campaign pada SLSA Daily Report, tanggal chat untuk Leads dan tanggal Booking untuk Booking. UNSPEC tercatat di Canvas gabungan.':'Bandingkan kode ad set dan creative per karakter dengan Raw Data. Periksa spasi, karakter asing, dan nama lama. Koreksi ejaan di sumber sales yang sudah diverifikasi agar impor berikutnya memakai nama yang benar.');
  if(!slsa&&reasons.has('missing')&&!reasons.has('ambiguous'))steps.push('Bila sales mengonfirmasi 0 Leads dan 0 Booking, buka Confirmed Zero Outcomes. Untuk setiap tanggal yang sudah dikonfirmasi, isi A dengan Report Key dari Raw Data, tanda |, dan Account Group. Isi B dan C dengan angka 0, lalu lengkapi tanggal, akun, nama ad, Ad ID dan sumber konfirmasi di D–H. Periksa dulu apakah kunci sudah ada.');
  steps.push('Setelah koreksi, klik Sinkronkan. Periksa Leads dan Booking untuk ad dan tanggal yang sama. Angka Results Meta tetap dibaca terpisah.');
  return '<details class="ops-help"><summary>How to resolve</summary><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+issueSheet(slsa?1810024927:531288135,slsa?'SLSA Daily Report':'Copy of Daily Report')+' · '+issueSheet(1162805758,'Raw Data')+(!slsa&&reasons.has('missing')?' · '+issueSheet(2026112401,'Confirmed Zero Outcomes'):'')+'</details>';
}
function renderIssueDesk(){
  const guide=(title,steps,links)=>'<details class="report-audit"><summary>'+title+'</summary><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+links+'</details>';
  const audit=loaded?reportAuditPanel(true):'<p>Menunggu data yang bisa diverifikasi. Periksa status sinkronisasi di atas.</p>';
  const imports=guide('Import or sync failed',[
    'Buka Import Log dan cocokkan sumber, rentang tanggal, serta waktu impor. Jika status SUCCESS, cek ad set pada Raw Data dan klik Sinkronkan.',
    'Jika impor gagal, periksa pesan di Import Issues. Perbaiki header, format tanggal atau sumber CSV yang ditandai, lalu Preview dan impor kembali rentang yang sudah diperbaiki.',
    'Jika data ada di Raw Data tetapi belum terlihat, periksa tanggal, brand, akun dan PIC. Ad set yang belum memiliki PIC tersedia di Ad set assignments.'
  ],issueSheet(2026110406,'Import Log')+' · '+issueSheet(2026110407,'Import Issues')+' · '+issueSheet(1162805758,'Raw Data'));
  const labels=guide('Key message or pillar missing',[
    'Cari kode creative di Creative Mapping. Cocokkan brand dan identitas iklan dengan kolom yang tersedia.',
    'Isi label sesuai materi iklan. Klik Sinkronkan lalu periksa creative pada periode yang sama.'
  ],issueSheet(2026110405,'Creative Mapping'));
  return '<section class="card card-body"><h2>Outcome matching</h2><p class="mini-note">Mengikuti filter dashboard. Buka How to resolve pada ad yang ingin diperiksa.</p>'+ (audit||'<p>No missing outcomes in this selection.</p>')+'</section><section class="card card-body"><h2>Import &amp; creative data</h2>'+imports+labels+'</section>';
}
