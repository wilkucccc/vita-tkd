// VITA: logika aplikasi (versi GitHub / Netlify)
const COL = {Normal:'#388E3C', Ringan:'#FBC02D', Sedang:'#F57C00', Berat:'#D32F2F'};
const GRADE = ['Normal','Ringan','Sedang','Berat'];
const RUJUK = {
  Normal:'Kontrol 12 bulan',
  Ringan:'Kontrol 6 bulan',
  Sedang:'Rujuk ke dokter spesialis mata dalam 3 bulan',
  Berat:'Rujuk segera ke dokter spesialis mata'
};
const SKOR = {Normal:0.08, Ringan:0.42, Sedang:0.67, Berat:0.91};
const KET = {
  Normal:'Tidak tampak tanda retinopati diabetik.',
  Ringan:'Tampak mikroaneurisma.',
  Sedang:'Tampak perdarahan dan eksudat.',
  Berat:'Tampak tanda risiko tinggi (PDR atau DME).'
};
const KEY = 'vita-data-v1';

const SEED = {
  pasien: [
    {id:1, nama:'Budi Suwarmo', usia:61, alamat:'Kel. Grendeng', hba:9.2, riwayat:[
      {tgl:'15 Mei 2026', grade:'Ringan'}, {tgl:'12 Sep 2026', grade:'Sedang'}, {tgl:'24 Nov 2026', grade:'Berat'}]},
    {id:2, nama:'Sri Madina', usia:58, alamat:'Kel. Purwokerto Kidul', hba:8.1, riwayat:[
      {tgl:'20 Okt 2026', grade:'Sedang'}]},
    {id:3, nama:'Agus Permin', usia:49, alamat:'Desa Karangklesem', hba:7.4, riwayat:[
      {tgl:'3 Nov 2026', grade:'Ringan'}]},
    {id:4, nama:'Dewi Rahmawati', usia:55, alamat:'Kel. Karangwangkal', hba:6.3, riwayat:[
      {tgl:'10 Nov 2026', grade:'Normal'}]}
  ],
  rujukan: [
    {id:1, pasienId:1, grade:'Berat', tgl:'24 Nov 2026', status:'Menunggu'},
    {id:2, pasienId:2, grade:'Sedang', tgl:'20 Okt 2026', status:'Menunggu'}
  ]
};

let data = load();
function load(){
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.pasien) return s; } catch(e){}
  return JSON.parse(JSON.stringify(SEED));
}
function save(){ localStorage.setItem(KEY, JSON.stringify(data)); }

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const getP = id => data.pasien.find(p => p.id == id);
const last = p => p.riwayat.length ? p.riwayat[p.riwayat.length-1] : null;
const tglHariIni = () => new Date().toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'});
const desimal = n => Number(n).toFixed(2).replace('.', ',');

// Navigasi dan peran
function setRole(r){
  document.body.className = 'role-' + r;
  $('rK').classList.toggle('on', r==='k');
  $('rP').classList.toggle('on', r==='p');
  go(r==='k' ? 'scr' : 'dash');
}
function go(v){
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.v===v));
  document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id===v));
  renderAll();
}
document.querySelectorAll('[data-role]').forEach(b => b.onclick = () => setRole(b.dataset.role));
document.querySelectorAll('nav button').forEach(b => b.onclick = () => go(b.dataset.v));

// Render
function renderAll(){ renderKader(); renderDash(); renderRujuk(); renderRiw(); }

function renderKader(){
  const sel = $('selPasien'), v = sel.value;
  sel.innerHTML = data.pasien.map(p => `<option value="${p.id}">${esc(p.nama)}</option>`).join('');
  if (v && getP(v)) sel.value = v;
  const p = getP(sel.value);
  $('phSub').textContent = p ? `${p.nama}, ${p.usia} th · HbA1c ${p.hba}%` : 'Belum ada pasien';
}

function renderDash(){
  const c = {Normal:0, Ringan:0, Sedang:0, Berat:0};
  data.pasien.forEach(p => { const h = last(p); if (h) c[h.grade]++; });
  const menunggu = data.rujukan.filter(r => r.status==='Menunggu').length;
  $('kpis').innerHTML = [
    ['Pasien diskrining', data.pasien.length, '#0B5F66'],
    ['Perlu rujukan', c.Sedang + c.Berat, '#C62828'],
    ['Menunggu persetujuan', menunggu, '#F57C00'],
    ['Hasil normal', c.Normal, '#2E7D32']
  ].map(k => `<div class="kpi"><small>${k[0]}</small><b style="color:${k[2]}">${k[1]}</b></div>`).join('');

  const urut = [...data.pasien].sort((a,b) => GRADE.indexOf(last(b)?.grade) - GRADE.indexOf(last(a)?.grade));
  $('tblPrioritas').innerHTML = '<tr><th>Pasien</th><th>Usia</th><th>Hasil</th><th>Skor</th><th>Tindak lanjut</th></tr>' +
    urut.map(p => {
      const h = last(p);
      return `<tr><td>${esc(p.nama)}</td><td>${p.usia}</td>
        <td>${h ? `<span class="tag ${h.grade}">${h.grade}</span>` : '-'}</td>
        <td>${h ? desimal(SKOR[h.grade]) : '-'}</td>
        <td>${h ? RUJUK[h.grade] : 'Belum diskrining'}</td></tr>`;
    }).join('');
}

function renderRujuk(){
  const el = $('listRujuk');
  if (!data.rujukan.length){ el.innerHTML = '<div class="card muted">Belum ada pengajuan rujukan.</div>'; return; }
  el.innerHTML = data.rujukan.map(r => {
    const p = getP(r.pasienId);
    const st = {Menunggu:'st-m', Disetujui:'st-ok', Ditolak:'st-no'}[r.status];
    return `<div class="req">
      <div class="row">
        <div><b>${esc(p.nama)}</b><div class="muted">${p.usia} th · hasil ${esc(r.tgl)}</div></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <span class="tag ${r.grade}">${r.grade}</span><span class="tag ${st}">${r.status}</span>
        </div>
      </div>
      <div class="muted" style="margin-top:6px">Tindak lanjut: ${RUJUK[r.grade]}</div>
      <div class="acts">
        ${r.status==='Menunggu' ? `<button class="btn-s" data-act="setuju" data-id="${r.id}">Setujui</button>
          <button class="btn-d" data-act="tolak" data-id="${r.id}">Tolak</button>` : ''}
        ${r.status==='Disetujui' ? `<button class="btn-o" data-act="surat" data-id="${r.id}">Lihat surat</button>` : ''}
      </div>
    </div>`;
  }).join('');
}

function renderRiw(){
  const sel = $('rwPasien'), v = sel.value;
  sel.innerHTML = data.pasien.map(p => `<option value="${p.id}">${esc(p.nama)}</option>`).join('');
  if (v && getP(v)) sel.value = v;
  const p = getP(sel.value); if (!p) return;
  $('rwJudul').textContent = `${p.nama} (${p.usia} th)`;
  const bars = p.riwayat.map(r => `<div class="${r.grade==='Berat'?'hi':''}" style="height:${SKOR[r.grade]*100}%"><span>${desimal(SKOR[r.grade])}</span></div>`).join('');
  const axis = p.riwayat.map(r => `<div>${esc(r.tgl)}</div>`).join('');
  const tl = p.riwayat.slice().reverse().map(r =>
    `<div><span class="tag ${r.grade}">${r.grade}</span><small>${esc(r.tgl)}: ${RUJUK[r.grade]}</small></div>`).join('')
    || '<span class="muted">Belum ada riwayat.</span>';
  $('rwBody').innerHTML = `<div class="row2" style="margin-top:12px">
    <div class="card"><p class="lbl">Skor risiko</p>
      <div class="chart">${bars || '<span class="muted">Belum ada data</span>'}</div>
      <div class="axis">${axis}</div></div>
    <div class="card"><p class="lbl">Timeline pemeriksaan</p>
      <div class="tl">${tl}</div>
      <button class="btn" style="margin-top:10px" id="btnWA">Kirim pengingat WhatsApp</button></div>
  </div>`;
  $('btnWA').onclick = () => alert(`Pengingat dikirim ke ${p.nama} (simulasi).`);
}

// Kader: unggah foto dan analisis
const file = $('file'), prev = $('preview'), btn = $('btnAnalisis');
$('dropZone').onclick = () => file.click();
file.onchange = () => {
  const f = file.files[0]; if (!f) return;
  prev.src = URL.createObjectURL(f); prev.style.display = 'block';
  btn.disabled = false; $('hasil').classList.add('hidden');
};
$('selPasien').onchange = renderKader;

function simulasi(){
  const g = GRADE[Math.floor(Math.random()*4)];
  return {grade:g, keterangan:KET[g], keyakinan:(0.75+Math.random()*0.2).toFixed(2), sumber:'Simulasi'};
}
function toBase64(f){
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result.split(',')[1]);
    r.onerror = rej;
    r.readAsDataURL(f);
  });
}
async function analisis(f){
  const image = await toBase64(f);
  const r = await fetch('/.netlify/functions/analyze', {
    method:'POST', headers:{'content-type':'application/json'},
    body: JSON.stringify({image, mime: f.type || 'image/jpeg'})
  });
  if (!r.ok){
    const e = await r.json().catch(()=>({}));
    throw new Error(e.error || 'Analisis gagal');
  }
  return {...(await r.json()), sumber:'Claude AI'};
}

btn.onclick = async () => {
  btn.disabled = true;
  const prog = $('prog'); prog.style.width = '35%';
  const box = $('hasil'); box.classList.remove('hidden');
  box.innerHTML = '<span class="muted">Menganalisis foto...</span>';
  let h, catatan = '';
  try { h = await analisis(file.files[0]); }
  catch(e){ h = simulasi(); catatan = `AI tidak tersedia (${esc(e.message)}). Hasil memakai simulasi.`; }
  prog.style.width = '100%'; setTimeout(() => prog.style.width = '0', 500);
  btn.disabled = false;

  const p = getP($('selPasien').value);
  if (h.grade === 'Tidak layak'){
    box.style.borderLeftColor = '#90A4AE';
    box.innerHTML = `<b>Foto tidak layak dinilai</b><p>${esc(h.keterangan)}</p><span class="note">Ambil ulang foto dengan fokus dan cahaya yang baik.</span>`;
    return;
  }
  box.style.borderLeftColor = COL[h.grade];
  box.innerHTML = `
    <span class="tag ${h.grade}">${h.grade}</span>
    <p>${esc(h.keterangan)}</p>
    <div class="muted">Keyakinan model ${esc(h.keyakinan)} · ${esc(h.sumber)}</div>
    <p><b>Tindak lanjut:</b> ${RUJUK[h.grade]}</p>
    ${catatan ? `<p class="note">${catatan}</p>` : ''}
    <p class="note">Hasil AI wajib ditinjau tenaga kesehatan.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <button class="btn" id="btnSimpan">Simpan hasil</button>
      ${(h.grade==='Sedang'||h.grade==='Berat') ? '<button class="btn-o" id="btnAjukan">Buat rujukan</button>' : ''}
    </div>`;

  $('btnSimpan').onclick = () => {
    p.riwayat.push({tgl: tglHariIni(), grade: h.grade}); save();
    $('btnSimpan').textContent = 'Tersimpan ✓'; $('btnSimpan').disabled = true;
    renderAll();
  };
  const aj = $('btnAjukan');
  if (aj) aj.onclick = () => {
    data.rujukan.push({id: Date.now(), pasienId: p.id, grade: h.grade, tgl: tglHariIni(), status:'Menunggu'});
    save(); aj.textContent = 'Diajukan ke Puskesmas ✓'; aj.disabled = true; renderAll();
  };
};

// Kader: tambah pasien
$('btnTambah').onclick = () => {
  const nama = $('pNama').value.trim(), usia = +$('pUsia').value;
  if (!nama || !usia){ alert('Isi nama dan usia.'); return; }
  data.pasien.push({id: Date.now(), nama, usia, alamat: $('pAlamat').value || '-', hba: +$('pHba').value || 0, riwayat: []});
  save();
  ['pNama','pUsia','pAlamat','pHba'].forEach(i => $(i).value = '');
  renderAll();
};

// Puskesmas: persetujuan dan surat
function putuskan(id, st){
  const r = data.rujukan.find(x => x.id === id); r.status = st; save(); renderAll();
  if (st === 'Disetujui') tampilSurat(id);
}
function tampilSurat(id){
  const r = data.rujukan.find(x => x.id === id), p = getP(r.pasienId);
  const h = last(p) || {grade:r.grade, tgl:r.tgl};
  const isi = `PUSKESMAS CONTOH, PURWOKERTO
Jl. Contoh No. 1, Purwokerto

Purwokerto, ${new Date().toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'})}
Nomor    : VITA/RUJ/${new Date().getFullYear()}/${String(p.id).slice(-4)}
Perihal  : Permohonan konsultasi dan rujukan

Kepada Yth.
Dokter Spesialis Mata, RSUD Margono Soekarjo
di tempat

Dengan hormat,

Bersama ini kami merujuk pasien berikut untuk pemeriksaan dan penatalaksanaan lebih lanjut:

Nama           : ${p.nama}
Usia           : ${p.usia} tahun
Alamat         : ${p.alamat}
Diagnosis      : Suspek retinopati diabetik (ICDR ${h.grade})
HbA1c terakhir : ${p.hba}%
Hasil skrining : ${h.grade} (${h.tgl}), foto fundus dengan analisis VITA
Tindak lanjut  : ${RUJUK[h.grade]}

Hasil skrining ini merupakan bantuan deteksi dan belum menggantikan pemeriksaan langsung oleh dokter spesialis mata.

Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.

Hormat kami,


(...............................)
Dokter Penanggung Jawab
Status persetujuan: ${r.status}`;
  const box = $('suratBox');
  box.textContent = isi; box.classList.remove('hidden');
  $('btnCetak').classList.remove('hidden');
  box.scrollIntoView({behavior:'smooth', block:'start'});
}
$('btnCetak').onclick = () => window.print();

$('listRujuk').addEventListener('click', e => {
  const b = e.target.closest('button[data-act]'); if (!b) return;
  const id = +b.dataset.id;
  if (b.dataset.act === 'setuju') putuskan(id, 'Disetujui');
  if (b.dataset.act === 'tolak') putuskan(id, 'Ditolak');
  if (b.dataset.act === 'surat') tampilSurat(id);
});

$('rwPasien').onchange = renderRiw;
renderAll();
