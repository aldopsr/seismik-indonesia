/* The observed national charts come from saved notebook outputs. */
const researchLayerSelect = document.getElementById('map-layer');
const researchLegend = document.getElementById('research-map-legend');
const researchHazardLayer = document.querySelector('.hazard-layer');
const researchLayerColors = {
  shi: ['#ffffb2', '#fecc5c', '#fd8d3c', '#e31a1c'],
  events: ['#dbeafe', '#93c5fd', '#3b82f6', '#1d4ed8', '#1e3a8a'],
  b: ['#3b4cc0', '#7b9ff9', '#cbd6e8', '#e9b4a0', '#b40426']
};

function researchCellColor(cell, layer) {
  if (layer === 'shi') {
    return researchLayerColors.shi[Math.min(3, Math.floor(cell[8] / 25))];
  }
  if (layer === 'events') {
    const index = [50, 100, 200, 500].filter(threshold => cell[3] >= threshold).length;
    return researchLayerColors.events[index];
  }
  if (!cell[7]) return '#9ca3af';
  const index = [.75, 1, 1.25, 1.5].filter(threshold => cell[6] >= threshold).length;
  return researchLayerColors.b[index];
}

function renderResearchLayer() {
  const layer = researchLayerSelect.value;
  const paths = researchHazardLayer.querySelectorAll('.research-cell');
  paths.forEach((path, index) => {
    path.style.fill = researchCellColor(window.SEISMIC_CELLS[index], layer);
  });
  const labels = {
    shi: ['Rendah (< 25)', 'Sedang (25 s.d. 49)', 'Tinggi (50 s.d. 74)', 'Sangat Tinggi (≥ 75)'],
    events: ['< 50 gempa', '50 s.d. 99', '100 s.d. 199', '200 s.d. 499', '≥ 500 gempa'],
    b: ['Tegangan tinggi (b < 0,75)', '0,75 s.d. 0,99', 'Normal (1,0 s.d. 1,24)', '1,25 s.d. 1,49', 'Rendah (≥ 1,5)']
  };
  researchLegend.replaceChildren();
  labels[layer].forEach((label, index) => {
    const item = document.createElement('span');
    const swatch = document.createElement('i');
    swatch.className = 'swatch';
    swatch.style.backgroundColor = researchLayerColors[layer][index];
    item.append(swatch, document.createTextNode(label));
    researchLegend.append(item);
  });
  if (layer === 'b') {
    const missing = document.createElement('span');
    missing.innerHTML = '<i class="swatch" style="background:#9ca3af"></i> b tidak terukur';
    researchLegend.append(missing);
  }
  const markerKey = document.createElement('span');
  markerKey.innerHTML = '<i class="swatch-dot"></i> Sel terpilih';
  researchLegend.append(markerKey);
}

function renderResearchScope() {
  const province = zoomedProvince;
  document.querySelectorAll('[data-research-scope]').forEach(label => {
    label.textContent = province || 'Indonesia';
  });
  document.getElementById('fmd-image').hidden = Boolean(province);
  document.getElementById('temporal-image').hidden = Boolean(province);
  document.getElementById('fmd-unavailable').hidden = !province;
  document.getElementById('temporal-unavailable').hidden = !province;
  document.querySelectorAll('[data-regional-note]').forEach(note => {
    note.textContent = `Peta sedang menyorot ${province || 'Indonesia'}. Distribusi magnitudo dan deret tahunan per provinsi belum diekspor dari notebook. Grafik nasional tersedia melalui tombol di bawah.`;
  });
  document.querySelectorAll('.province-bar').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.province === province));
  });
}

researchHazardLayer.replaceChildren();
const svgNamespace = 'http://www.w3.org/2000/svg';
const researchPaths = document.createDocumentFragment();
window.SEISMIC_CELLS.forEach(cell => {
  const ring = cell[0];
  const coordinates = [];
  for (let index = 0; index < ring.length; index += 2) {
    coordinates.push(`${projX(ring[index])},${projY(ring[index + 1])}`);
  }
  const polygon = document.createElementNS(svgNamespace, 'path');
  polygon.classList.add('research-cell');
  polygon.setAttribute('d', `M${coordinates.join(' ')}z`);
  const title = document.createElementNS(svgNamespace, 'title');
  title.textContent = `Skor Bahaya ${fmtDec(cell[8], 1)}/100 · ${fmtInt(cell[3])} gempa · Tegangan (nilai b) ${cell[7] ? fmtDec(cell[6], 2) : 'estimasi'} · Petak ${cell[1]}`;
  polygon.append(title);
  researchPaths.append(polygon);
});
researchHazardLayer.append(researchPaths);
researchLayerSelect.addEventListener('change', renderResearchLayer);
document.querySelectorAll('.show-national').forEach(button => button.addEventListener('click', resetZoom));

const provinceComparison = document.getElementById('province-comparison');
provinceComparison.innerHTML = `
  <div class="figure-heading"><h3 class="panel-title">Rata-rata skor bahaya per provinsi</h3><span class="panel-sub">10 provinsi tertinggi · skala 0 s.d. 100</span></div>
  <p class="panel-sub">Klik salah satu batang provinsi untuk memperbesar posisinya di peta di atas.</p>
  <div class="province-bars"></div>
`;
const provinceBars = provinceComparison.querySelector('.province-bars');
PROVINCE_DATA.filter(province => province.cells > 0)
  .sort((left, right) => right.mean_shi - left.mean_shi)
  .slice(0, 10)
  .forEach(province => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'province-bar';
    button.dataset.province = province.province;
    button.setAttribute('aria-pressed', 'false');
    const name = document.createElement('span');
    name.textContent = province.province;
    const track = document.createElement('span');
    track.className = 'province-bar-track';
    const fill = document.createElement('span');
    fill.className = 'province-bar-fill';
    fill.style.width = `${province.mean_shi * 100}%`;
    track.append(fill);
    const score = document.createElement('span');
    score.className = 'province-bar-value';
    score.textContent = fmtDec(province.mean_shi * 100, 1);
    button.append(name, track, score);
    button.addEventListener('click', () => selectProvince(province.province));
    provinceBars.append(button);
  });
renderResearchLayer();
renderResearchScope();

function renderPriorityExplanation() {
  const explanations = {
    top20: {
      title: 'Bahaya Alam Murni (Skor SHI)',
      meaning: 'Mengukur seberapa aktif alam berguncang tanpa melihat jumlah penduduk. Maluku Utara mendominasi 17 dari 20 petak teratas, mayoritas di wilayah laut.',
      action: 'Dipakai untuk memetakan titik pertemuan lempeng paling aktif di Indonesia. Klik baris tabel untuk melihat lokasinya di peta.',
      limit: 'Belum memperhitungkan kepadatan penduduk maupun jenis bangunan di permukaan.'
    },
    srei: {
      title: 'Ancaman ke Warga Padat Penduduk (Skor SREI)',
      meaning: 'Menggabungkan keaktifan gempa dengan kepadatan penduduk BPS dan posisi darat/laut. Hasilnya, risiko tertinggi berpindah dari Maluku Utara ke daratan padat di Banten, Jawa Barat, Bali, dan DI Yogyakarta.',
      action: 'Membantu BNPB, BPBD, dan Pemda menentukan prioritas edukasi warga, jalur evakuasi, dan penempatan logistik darurat.',
      limit: 'Kepadatan penduduk menggunakan rata-rata tingkat provinsi dan belum menghitung konstruksi tiap bangunan.'
    },
    tsunami: {
      title: 'Zona Potensi Tsunami (74 Petak Laut)',
      meaning: 'Menyaring petak laut yang mayoritas gempanya dangkal (≥ 50%) dan pernah mengalami gempa kuat M ≥ 6,5 setelah kalibrasi gempa raksasa. Peringkat teratas ada di Aceh, Bengkulu, dan Sumatera Barat.',
      action: 'Menjadi daftar prioritas awal untuk kajian mitigasi pesisir dan penempatan rambu evakuasi tsunami.',
      limit: 'Tidak memodelkan tinggi gelombang atau jangkauan genangan ke darat.'
    },
    gap: {
      title: 'Zona Menyimpan Tegangan (Kandidat Seismic Gap)',
      meaning: 'Menampilkan contoh dari 1.205 petak yang indikasi tegangan batuannya tinggi (nilai b < 0,75) dan pernah gempa M ≥ 5,5, namun belum melepas gempa M ≥ 6,0 selama 2005 s.d. 2024.',
      action: 'Membantu BMKG dan peneliti memilih wilayah prioritas evaluasi sensor seismograf.',
      limit: 'Bersifat penanda awal dari data statistik katalog, bukan ramalan pasti kapan gempa terjadi.'
    },
    shaking: {
      title: 'Guncangan di Wilayah Daratan',
      meaning: 'Khusus menyaring petak yang berada di daratan dengan kombinasi bahaya alam, gempa dangkal, dan magnitudo maksimum tinggi.',
      action: 'Berguna sebagai acuan awal pengetatan standar bangunan tahan gempa dan evaluasi tata ruang daerah.',
      limit: 'Belum memperhitungkan jenis tanah lunak setempat atau perhitungan percepatan tanah (PGA).'
    }
  };
  const explanation = explanations[activeTab];
  const target = document.getElementById('priority-explanation');
  target.replaceChildren();
  const heading = document.createElement('h3');
  heading.textContent = explanation.title;
  target.append(heading);
  const overview = document.createElement('p');
  overview.textContent = explanation.meaning;
  target.append(overview);
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'Penggunaan dan batas analisis';
  details.append(summary);
  for (const [label, text] of [['Penggunaan', explanation.action], ['Batas analisis', explanation.limit]]) {
    const paragraph = document.createElement('p');
    const bold = document.createElement('strong');
    bold.textContent = label + '. ';
    paragraph.append(bold, document.createTextNode(text));
    details.append(paragraph);
  }
  target.append(details);
}

document.querySelectorAll('[data-priority]').forEach(link => {
  link.addEventListener('click', () => {
    tableSearchInput.value = '';
    tableSearch = '';
    document.querySelector(`.comp-tab-btn[data-tab="${link.dataset.priority}"]`).click();
  });
});
renderPriorityExplanation();
