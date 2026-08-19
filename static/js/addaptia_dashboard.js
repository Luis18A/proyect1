/* ==========================================================================
   Addaptia Data - Master Blueprint v2 Dashboard Engine & SQLite Audit Log
   ========================================================================== */

const BRAND_COLORS = ['#FF654E', '#243E9D', '#653878', '#FF8B8E', '#1D9C72', '#E99527'];

let currentDataset = [];
let brandColorMap = {};
let chartInstances = {};
let editableSummaryState = {};

function getSampleNormalizedData() {
  const brands = ["Addaptia Client", "Competidor Alpha", "Competidor Beta", "Competidor Gamma"];
  const channels = ["TWITTER", "FACEBOOK", "INSTAGRAM", "NEWS", "YOUTUBE"];
  const topics = ["Innovación Tech", "Atención al Cliente", "Precios & Ofertas", "Sostenibilidad", "Calidad de Producto"];
  const emotions = ["Joy", "Trust", "Fear", "Surprise", "Sadness", "Disgust", "Anger", "Anticipation"];
  
  const sample = [];
  const baseDate = new Date(2026, 7, 1);
  
  for (let i = 1; i <= 240; i++) {
    const brand = brands[i % brands.length];
    const channel = channels[(i * 3) % channels.length];
    const topic = topics[(i * 7) % topics.length];
    const dayOffset = Math.floor(i / 8);
    const pubDate = new Date(baseDate.getTime() + dayOffset * 86400000);
    
    let sentiment = "positive";
    if (i % 3 === 0) sentiment = "neutral";
    if (i % 7 === 0) sentiment = "negative";
    
    const reactions = Math.floor(Math.random() * 450) + 20;
    const comments = Math.floor(Math.random() * 120) + 5;
    const shares = Math.floor(Math.random() * 80) + 2;
    const interactions = reactions + comments + shares;
    const reach = Math.floor(interactions * (Math.random() * 30 + 15));
    
    sample.push({
      post_url: `https://social-platform.com/post/${100000 + i}`,
      post_text: `Analizando el desempeño estratégico de ${brand} en el sector. ${topic} sigue siendo un factor decisivo. #${brand.replace(/\s+/g,'')}`,
      published_at: pubDate.toISOString(),
      source_type: channel,
      post_type: i % 2 === 0 ? "IMAGE" : "TEXT",
      profile_id: `profile_${brand.toLowerCase().replace(/\s+/g, '_')}`,
      mencion_a: brand,
      source_name: `${channel}_Media`,
      author_name: `User_${i}`,
      sentiment_score: sentiment,
      plutchik_primary_emotion: emotions[i % emotions.length],
      plutchik_joy: Math.sin(i * 0.1) * 0.4 + 0.5,
      plutchik_trust: Math.cos(i * 0.1) * 0.4 + 0.5,
      plutchik_fear: Math.sin(i * 0.2) * 0.3 + 0.2,
      plutchik_surprise: Math.cos(i * 0.2) * 0.3 + 0.3,
      plutchik_sadness: Math.sin(i * 0.3) * 0.2 + 0.1,
      plutchik_disgust: Math.cos(i * 0.3) * 0.2 + 0.1,
      plutchik_anger: Math.sin(i * 0.4) * 0.2 + 0.1,
      plutchik_anticipation: Math.cos(i * 0.4) * 0.4 + 0.5,
      total_reactions: reactions,
      total_comments: comments,
      total_shares: shares,
      total_interactions: interactions,
      reach_estimated: reach,
      views_or_reach: reach,
      tema: topic
    });
  }
  return sample;
}

function sanitizeDataset(rawData) {
  if (!Array.isArray(rawData) || rawData.length === 0) return [];
  return rawData.filter(row => {
    const source = String(row.source_name || row['source_name'] || '').toLowerCase();
    return !source.includes('total') && !source.includes('subtotal') && !source.includes('promedio');
  }).map(row => {
    const brand = String(row.mencion_a || row['mencion a'] || row.profile_id || 'Marca General').trim();
    const text = String(row.post_text || row['post_text'] || '').trim();
    const url = String(row.post_url || '#');
    const source_type = String(row.source_type || 'OTRO').toUpperCase();
    const published_at = row.published_at || new Date().toISOString();
    const tema = String(row.tema || row['tema'] || 'General').trim();

    const parseNum = (val) => {
      if (typeof val === 'number') return val;
      if (!val) return 0;
      const n = parseFloat(String(val).replace(/[\$,%]/g, '').replace(/,/g, '').trim());
      return isNaN(n) ? 0 : n;
    };

    let sentiment = String(row.sentiment_score || 'neutral').toLowerCase();
    if (sentiment === '1' || sentiment === 'positive' || sentiment === 'pos') sentiment = 'positive';
    else if (sentiment === '-1' || sentiment === 'negative' || sentiment === 'neg') sentiment = 'negative';
    else sentiment = 'neutral';

    const reactions = parseNum(row.total_reactions);
    const comments = parseNum(row.total_comments);
    const shares = parseNum(row.total_shares);
    let total_interactions = parseNum(row.total_interactions) || (reactions + comments + shares);
    const reach = parseNum(row.views_or_reach || row.reach_estimated);

    return {
      brand, post_text: text, post_url: url, source_type,
      published_at: new Date(published_at), sentiment,
      plutchik_joy: parseNum(row.plutchik_joy || 0.5),
      plutchik_trust: parseNum(row.plutchik_trust || 0.5),
      plutchik_fear: parseNum(row.plutchik_fear || 0.2),
      plutchik_surprise: parseNum(row.plutchik_surprise || 0.3),
      plutchik_sadness: parseNum(row.plutchik_sadness || 0.2),
      plutchik_disgust: parseNum(row.plutchik_disgust || 0.1),
      plutchik_anger: parseNum(row.plutchik_anger || 0.1),
      plutchik_anticipation: parseNum(row.plutchik_anticipation || 0.4),
      total_reactions: reactions, total_comments: comments, total_shares: shares,
      total_interactions, reach_estimated: reach, views_or_reach: reach, tema
    };
  });
}

function buildBrandColorMap(dataset) {
  const uniqueBrands = Array.from(new Set(dataset.map(d => d.brand)));
  brandColorMap = {};
  uniqueBrands.forEach((brand, idx) => {
    brandColorMap[brand] = BRAND_COLORS[idx % BRAND_COLORS.length];
  });
  return uniqueBrands;
}

function renderDashboard(dataset) {
  currentDataset = dataset;
  const uniqueBrands = buildBrandColorMap(dataset);
  renderHeader(dataset, uniqueBrands);
  renderExecutiveSummary(dataset, uniqueBrands);
  renderScorecards(dataset);
  renderShareOfVoice(dataset, uniqueBrands);
  renderVolumeTimeline(dataset, uniqueBrands);
  renderComparativeSentiment(dataset, uniqueBrands);
  renderEmotionRadar(dataset, uniqueBrands);
  renderPetalChart(dataset, uniqueBrands);
  renderReachBreakdown(dataset, uniqueBrands);
  renderTopPerformingCards(dataset, uniqueBrands);
}

function renderHeader(dataset, uniqueBrands) {
  const dates = dataset.map(d => d.published_at).sort((a,b) => a - b);
  const minDate = dates[0] ? dates[0].toLocaleDateString('es-ES') : 'N/A';
  const maxDate = dates[dates.length - 1] ? dates[dates.length - 1].toLocaleDateString('es-ES') : 'N/A';
  
  const periodEl = document.getElementById('header-period');
  if (periodEl) periodEl.textContent = `${minDate} - ${maxDate}`;
  
  const badgesEl = document.getElementById('header-brands-badges');
  if (badgesEl) {
    badgesEl.innerHTML = uniqueBrands.map(b => `<span class="px-2 py-0.5 bg-surface-container rounded border border-outline-variant/50">${b}</span>`).join('');
  }
}

function renderExecutiveSummary(dataset, uniqueBrands) {
  const totalMentions = dataset.length;
  const brandCounts = {};
  dataset.forEach(d => { brandCounts[d.brand] = (brandCounts[d.brand] || 0) + 1; });
  const topBrand = Object.keys(brandCounts).reduce((a, b) => brandCounts[a] > brandCounts[b] ? a : b, uniqueBrands[0] || 'Cliente');
  const posCount = dataset.filter(d => d.sentiment === 'positive').length;
  const posPercent = ((posCount / totalMentions) * 100).toFixed(1);
  const channelCounts = {};
  dataset.forEach(d => { channelCounts[d.source_type] = (channelCounts[d.source_type] || 0) + 1; });
  const topChannel = Object.keys(channelCounts).reduce((a, b) => channelCounts[a] > channelCounts[b] ? a : b, 'TWITTER');
  const avgJoy = (dataset.reduce((acc, d) => acc + d.plutchik_joy, 0) / totalMentions * 100).toFixed(0);
  const avgTrust = (dataset.reduce((acc, d) => acc + d.plutchik_trust, 0) / totalMentions * 100).toFixed(0);
  const totalInteractions = dataset.reduce((acc, d) => acc + d.total_interactions, 0);

  const defaultInsights = [
    `1. Volumen Total & Líder: Se registraron ${totalMentions.toLocaleString()} menciones en total. ${topBrand} lidera la conversación con ${brandCounts[topBrand]} menciones.`,
    `2. Sentimiento Predominante: El sentimiento positivo alcanza el ${posPercent}%, superando el promedio de la industria frente a los competidores.`,
    `3. Canal de Mayor Impacto: ${topChannel} concentra el mayor volumen de publicaciones e interacciones dentro de la muestra analizada.`,
    `4. Perfil Emocional Plutchik: Destaca un índice de Confianza (${avgTrust}%) y Alegría (${avgJoy}%), impulsando una percepción de marca favorable.`,
    `5. Generación de Engagement: Se acumularon ${totalInteractions.toLocaleString()} interacciones totales (reacciones, comentarios y compartidos).`
  ];

  for (let i = 1; i <= 5; i++) {
    const textarea = document.getElementById(`summary-text-${i}`);
    if (textarea && !editableSummaryState[i]) {
      textarea.value = defaultInsights[i - 1];
      textarea.addEventListener('input', (e) => { editableSummaryState[i] = e.target.value; });
    }
  }
}

function renderScorecards(dataset) {
  const totalMentions = dataset.length;
  const totalReach = dataset.reduce((acc, d) => acc + d.views_or_reach, 0);
  const totalInteractions = dataset.reduce((acc, d) => acc + d.total_interactions, 0);
  const posCount = dataset.filter(d => d.sentiment === 'positive').length;
  const posPercent = totalMentions > 0 ? ((posCount / totalMentions) * 100).toFixed(1) : '0';

  if (document.getElementById('kpi-mentions')) document.getElementById('kpi-mentions').textContent = totalMentions.toLocaleString();
  if (document.getElementById('kpi-reach')) document.getElementById('kpi-reach').textContent = (totalReach / 1000).toFixed(1) + 'k';
  if (document.getElementById('kpi-interactions')) document.getElementById('kpi-interactions').textContent = totalInteractions.toLocaleString();
  if (document.getElementById('kpi-sentiment')) document.getElementById('kpi-sentiment').textContent = posPercent + '%';
}

function renderShareOfVoice(dataset, uniqueBrands) {
  const el = document.getElementById('chart-sov');
  if (!el) return;
  const ctx = el.getContext('2d');
  if (chartInstances.sov) chartInstances.sov.destroy();
  const brandCounts = uniqueBrands.map(brand => dataset.filter(d => d.brand === brand).length);
  const backgroundColors = uniqueBrands.map(b => brandColorMap[b]);

  chartInstances.sov = new Chart(ctx, {
    type: 'doughnut',
    data: { labels: uniqueBrands, datasets: [{ data: brandCounts, backgroundColor: backgroundColors, borderWidth: 2, borderColor: '#FFFFFF' }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, cutout: '65%' }
  });
}

function renderVolumeTimeline(dataset, uniqueBrands) {
  const el = document.getElementById('chart-timeline');
  if (!el) return;
  const ctx = el.getContext('2d');
  if (chartInstances.timeline) chartInstances.timeline.destroy();
  const dateMap = {};
  dataset.forEach(d => {
    const key = d.published_at.toISOString().split('T')[0];
    if (!dateMap[key]) dateMap[key] = {};
    dateMap[key][d.brand] = (dateMap[key][d.brand] || 0) + 1;
  });
  const sortedDates = Object.keys(dateMap).sort();
  const datasets = uniqueBrands.map(brand => {
    const color = brandColorMap[brand];
    return { label: brand, data: sortedDates.map(k => dateMap[k][brand] || 0), borderColor: color, backgroundColor: color + '22', fill: true, tension: 0.3, borderWidth: 2 };
  });
  chartInstances.timeline = new Chart(ctx, {
    type: 'line',
    data: { labels: sortedDates, datasets: datasets },
    options: { responsive: true, maintainAspectRatio: false, scales: { x: { grid: { display: false } }, y: { grid: { color: '#ECECEF' }, beginAtZero: true } } }
  });
}

function renderComparativeSentiment(dataset, uniqueBrands) {
  const el = document.getElementById('chart-sentiment');
  if (!el) return;
  const ctx = el.getContext('2d');
  if (chartInstances.sentiment) chartInstances.sentiment.destroy();
  const posData = [], neuData = [], negData = [];
  uniqueBrands.forEach(brand => {
    const brandData = dataset.filter(d => d.brand === brand);
    const total = brandData.length || 1;
    posData.push(((brandData.filter(d => d.sentiment === 'positive').length / total) * 100).toFixed(1));
    neuData.push(((brandData.filter(d => d.sentiment === 'neutral').length / total) * 100).toFixed(1));
    negData.push(((brandData.filter(d => d.sentiment === 'negative').length / total) * 100).toFixed(1));
  });
  chartInstances.sentiment = new Chart(ctx, {
    type: 'bar',
    data: { labels: uniqueBrands, datasets: [{ label: 'Positivo', data: posData, backgroundColor: '#1D9C72' }, { label: 'Neutral', data: neuData, backgroundColor: '#243E9D' }, { label: 'Negativo', data: negData, backgroundColor: '#D94252' }] },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true, max: 100 }, y: { stacked: true } } }
  });
}

function renderEmotionRadar(dataset, uniqueBrands) {
  const el = document.getElementById('chart-radar');
  if (!el) return;
  const ctx = el.getContext('2d');
  if (chartInstances.radar) chartInstances.radar.destroy();
  const emotionKeys = ['plutchik_joy', 'plutchik_trust', 'plutchik_fear', 'plutchik_surprise', 'plutchik_sadness', 'plutchik_disgust', 'plutchik_anger', 'plutchik_anticipation'];
  const emotionLabels = ['Alegría', 'Confianza', 'Miedo', 'Sorpresa', 'Tristeza', 'Asco', 'Ira', 'Anticipación'];
  const datasets = uniqueBrands.map(brand => {
    const brandData = dataset.filter(d => d.brand === brand);
    const len = brandData.length || 1;
    const averages = emotionKeys.map(key => (brandData.reduce((acc, row) => acc + (row[key] || 0), 0) / len).toFixed(2));
    const color = brandColorMap[brand];
    return { label: brand, data: averages, borderColor: color, backgroundColor: color + '33', pointBackgroundColor: color };
  });
  chartInstances.radar = new Chart(ctx, { type: 'radar', data: { labels: emotionLabels, datasets }, options: { responsive: true, maintainAspectRatio: false } });
}

function renderPetalChart(dataset, uniqueBrands) {
  const container = document.getElementById('petal-chart-container');
  if (!container) return;
  const topicCounts = {};
  dataset.forEach(d => { topicCounts[d.tema] = (topicCounts[d.tema] || 0) + 1; });
  const topics = Object.keys(topicCounts).sort((a,b) => topicCounts[b] - topicCounts[a]).slice(0, 5);
  const maxCount = Math.max(...topics.map(t => topicCounts[t]), 1);

  const size = 260, center = size / 2, numPetals = topics.length || 1;
  let svgContent = `<svg viewBox="0 0 ${size} ${size}" class="w-48 h-48">`;
  topics.forEach((topic, idx) => {
    const angle = (idx * (360 / numPetals) - 90) * (Math.PI / 180);
    const petalLength = 40 + (topicCounts[topic] / maxCount) * 50;
    const endX = center + Math.cos(angle) * petalLength;
    const endY = center + Math.sin(angle) * petalLength;
    const controlX1 = center + Math.cos(angle - 0.4) * (petalLength * 0.7);
    const controlY1 = center + Math.sin(angle - 0.4) * (petalLength * 0.7);
    const controlX2 = center + Math.cos(angle + 0.4) * (petalLength * 0.7);
    const controlY2 = center + Math.sin(angle + 0.4) * (petalLength * 0.7);
    const color = BRAND_COLORS[idx % BRAND_COLORS.length];
    svgContent += `<path class="petal-leaf" d="M ${center} ${center} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY} C ${controlX2} ${controlY2}, ${controlX1} ${controlY1}, ${center} ${center}" fill="${color}" opacity="0.85"><title>${topic}: ${topicCounts[topic]}</title></path>`;
  });
  svgContent += `<circle cx="${center}" cy="${center}" r="28" fill="#FFFFFF" stroke="#E9E9EC" stroke-width="2"/><text x="${center}" y="${center + 4}" text-anchor="middle" font-family="Manrope" font-size="12" font-weight="700" fill="#090909">${dataset.length}</text></svg>`;
  
  let legendHtml = `<div class="flex flex-wrap gap-2 justify-center mt-2 text-xs">`;
  topics.forEach((t, i) => {
    const color = BRAND_COLORS[i % BRAND_COLORS.length];
    legendHtml += `<div class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full" style="background:${color}"></span><span>${t} (${topicCounts[t]})</span></div>`;
  });
  legendHtml += `</div>`;
  container.innerHTML = svgContent + legendHtml;
}

function renderReachBreakdown(dataset, uniqueBrands) {
  const el = document.getElementById('chart-reach');
  if (!el) return;
  const ctx = el.getContext('2d');
  if (chartInstances.reach) chartInstances.reach.destroy();
  const channels = ['TWITTER', 'FACEBOOK', 'INSTAGRAM', 'NEWS', 'YOUTUBE'];
  const datasets = uniqueBrands.map(brand => {
    const brandData = dataset.filter(d => d.brand === brand);
    const reachPerChannel = channels.map(ch => brandData.filter(d => d.source_type === ch).reduce((acc, r) => acc + r.views_or_reach, 0));
    return { label: brand, data: reachPerChannel, backgroundColor: brandColorMap[brand] };
  });
  chartInstances.reach = new Chart(ctx, { type: 'bar', data: { labels: channels, datasets }, options: { responsive: true, maintainAspectRatio: false } });
}

function renderTopPerformingCards(dataset, uniqueBrands) {
  const container = document.getElementById('social-cards-container');
  if (!container) return;
  container.innerHTML = '';
  uniqueBrands.forEach(brand => {
    const topPosts = dataset.filter(d => d.brand === brand).sort((a,b) => b.total_interactions - a.total_interactions).slice(0, 1);
    topPosts.forEach(post => {
      const cardHtml = `
        <div class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/30 shadow-sm flex flex-col justify-between">
          <div class="flex justify-between items-center mb-3">
            <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-surface-container text-primary">${post.source_type}</span>
            <span class="text-xs text-secondary">${post.published_at.toLocaleDateString('es-ES')}</span>
          </div>
          <div class="font-bold text-sm mb-2" style="color:${brandColorMap[brand]}">${brand}</div>
          <p class="text-xs text-on-surface mb-4 line-clamp-3">"${post.post_text}"</p>
          <div class="flex justify-between items-center text-xs text-secondary pt-3 border-t border-outline-variant/30">
            <span>👍 ${post.total_reactions}</span>
            <span>💬 ${post.total_comments}</span>
            <span>🔁 ${post.total_shares}</span>
            <span class="font-bold text-primary">🔥 ${post.total_interactions}</span>
          </div>
        </div>`;
      container.innerHTML += cardHtml;
    });
  });
}

// Fetch SQLite Login Audit Logs from Flask Controller API
async function fetchSQLiteLoginLogs() {
  const container = document.getElementById('sqlite-logs-container');
  if (!container) return;
  try {
    const res = await fetch('/api/login-logs');
    if (res.ok) {
      const logs = await res.json();
      if (logs.length === 0) {
        container.innerHTML = '<div>No hay registros aún en SQLite.</div>';
        return;
      }
      container.innerHTML = logs.map(log => {
        const badgeColor = log.status === 'SUCCESS' ? 'color:#1D9C72' : 'color:#D94252';
        return `<div>[${log.timestamp}] Intento: <strong>${log.username_attempted}</strong> | Estado: <span style="${badgeColor}; font-weight:bold">${log.status}</span> | IP: ${log.ip_address || '127.0.0.1'}</div>`;
      }).join('');
    }
  } catch (e) {
    console.error('Error al cargar logs desde SQLite:', e);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const initialData = sanitizeDataset(getSampleNormalizedData());
  renderDashboard(initialData);
  fetchSQLiteLoginLogs();

  const fileInput = document.getElementById('excel-file-input');
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function(evt) {
          const data = new Uint8Array(evt.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          let sheetName = workbook.SheetNames.find(name => name.toLowerCase().includes('normalized')) || workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const rawJson = XLSX.utils.sheet_to_json(worksheet);
          renderDashboard(sanitizeDataset(rawJson));
        };
        reader.readAsArrayBuffer(e.target.files[0]);
      }
    });
  }

  const syncBtn = document.getElementById('btn-sync');
  if (syncBtn) {
    syncBtn.addEventListener('click', () => {
      renderDashboard(currentDataset);
      fetchSQLiteLoginLogs();
      alert('¡Datos del Dashboard y registros de SQLite sincronizados!');
    });
  }

  const exportBtn = document.getElementById('btn-export-pdf');
  if (exportBtn) exportBtn.addEventListener('click', () => window.print());
});
