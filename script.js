/* ══════════════════════════════════════════════════════════════
   THEME ENGINE — Runs instantly to avoid flash of wrong theme
══════════════════════════════════════════════════════════════ */
(function () {
    const STORAGE_KEY = 'chennai_theme';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem(STORAGE_KEY);
    // Default: respect saved → system preference → dark
    const initial = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', initial);
})();

// ── Auth Guard ─────────────────────────────────────────────────
(function () {
    const user = JSON.parse(localStorage.getItem('chennai_user') || 'null');
    if (!user) { window.location.href = 'auth.html'; return; }
    document.addEventListener('DOMContentLoaded', () => {
        const avatarEl = document.getElementById('user-avatar');
        const nameEl = document.getElementById('user-name');
        const greetEl = document.getElementById('page-greeting');
        if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();
        if (nameEl) nameEl.textContent = user.name;
        if (greetEl) greetEl.textContent = `Hi, ${user.name}! Welcome back 👋`;
    });
})();

function logout() {
    localStorage.removeItem('chennai_user');
    window.location.href = 'auth.html';
}

// ── Location map (display → model id) ──────────────────────────
const locationMap = {
    // Central Premium
    "T Nagar - Usman Road": "T_Nagar_Usman_Road",
    "T Nagar - GN Chetty Road": "T_Nagar_GN_Chetty_Road",
    "T Nagar - Pondy Bazaar": "T_Nagar_Pondy_Bazaar",
    "T Nagar - Panagal Park": "T_Nagar_Panagal_Park",
    "T Nagar - Venkatanarayana Road": "T_Nagar_Venkatanarayana_Road",
    "T Nagar - Uthamar Gandhi Salai": "T_Nagar_Uthamar_Gandhi_Salai",
    "Nungambakkam - College Road": "Nungambakkam_College_Road",
    "Nungambakkam - Haddows Road": "Nungambakkam_Haddows_Road",
    "Nungambakkam - Sterling Road": "Nungambakkam_Sterling_Road",
    "Nungambakkam - Valluvar Kottam": "Nungambakkam_Valluvar_Kottam",
    "Alwarpet - Cenotaph Road": "Alwarpet_Cenotaph_Road",
    "Alwarpet - CP Ramaswamy Road": "Alwarpet_CP_Ramaswamy_Road",
    "Alwarpet - Eldams Road": "Alwarpet_Eldams_Road",
    "Mylapore - Kutchery Road": "Mylapore_Kutchery_Road",
    "Mylapore - East Mada Street": "Mylapore_East_Mada_Street",
    "Mylapore - Luz Corner": "Mylapore_Luz_Corner",
    "Mylapore - Santhome High Road": "Mylapore_Santhome_High_Road",
    "Gopalapuram - Avvai Shanmugam Salai": "Gopalapuram_Avvai_Shanmugam_Salai",
    "Gopalapuram - Lloyds Road": "Gopalapuram_Lloyds_Road",
    "Royapettah - Whites Road": "Royapettah_Whites_Road",
    "Royapettah - Peters Road": "Royapettah_Peters_Road",
    // Kodambakkam
    "Kodambakkam - Arcot Road": "Kodambakkam_Arcot_Road",
    "Kodambakkam - High Road": "Kodambakkam_Kodambakkam_High_Road",
    "Kodambakkam - Bazaar Road": "Kodambakkam_Bazaar_Road",
    "Kodambakkam - Gangadeeswarar Colony": "Kodambakkam_Gangadeeswarar_Colony",
    "Kodambakkam - 100 Feet Road": "Kodambakkam_100_Feet_Road",
    // Virugambakkam
    "Virugambakkam - Main Road": "Virugambakkam_Main_Road",
    "Virugambakkam - Arcot Road": "Virugambakkam_Arcot_Road",
    "Virugambakkam - Raghavendra Nagar": "Virugambakkam_Raghavendra_Nagar",
    "Virugambakkam - Bharathi Nagar": "Virugambakkam_Bharathi_Nagar",
    "Virugambakkam - P H Road": "Virugambakkam_P_H_Road",
    // KK Nagar
    "KK Nagar - Anna Salai Link": "KK_Nagar_Anna_Salai_Link",
    "KK Nagar - Double Road": "KK_Nagar_Double_Road",
    "KK Nagar - Ramaswamy Salai": "KK_Nagar_Ramaswamy_Salai",
    "KK Nagar - 7th Avenue": "KK_Nagar_7th_Avenue",
    "KK Nagar - Ashok Nagar Link": "KK_Nagar_Ashok_Nagar_Link",
    "KK Nagar - West Main Road": "KK_Nagar_West_Main_Road",
    // Koyambedu
    "Koyambedu - Market Road": "Koyambedu_Market_Road",
    "Koyambedu - CMBT Road": "Koyambedu_CMBT_Road",
    "Koyambedu - JN Salai": "Koyambedu_Jawaharlal_Nehru_Salai",
    "Koyambedu - Poonamallee High Road": "Koyambedu_Poonamallee_High_Road",
    "Koyambedu - Nerkundram Main Road": "Koyambedu_Nerkundram_Main_Road",
    "Koyambedu - Trunk Road": "Koyambedu_Trunk_Road",
    // Ramapuram
    "Ramapuram - Mount Poonamallee Road": "Ramapuram_Mount_Poonamallee_Road",
    "Ramapuram - Arcot Road": "Ramapuram_Arcot_Road",
    "Ramapuram - Main Road": "Ramapuram_Ramapuram_Main_Road",
    "Ramapuram - Arunachalam Road": "Ramapuram_Arunachalam_Road",
    // Washermanpet
    "Washermanpet - High Road": "Washermanpet_High_Road",
    "Washermanpet - Mint Street": "Washermanpet_Mint_Street",
    "Washermanpet - Basin Bridge Road": "Washermanpet_Basin_Bridge_Road",
    "Washermanpet - Mannady Main Road": "Washermanpet_Mannady_Main_Road",
    // Guindy
    "Guindy - GST Road": "Guindy_GST_Road",
    "Guindy - Mount Road Industrial Estate": "Guindy_Mount_Road_Industrial_Estate",
    "Guindy - Race Course Road": "Guindy_Race_Course_Road",
    "Guindy - Sardar Patel Road": "Guindy_Sardar_Patel_Road",
    "Guindy - Kathipara Junction": "Guindy_Kathipara_Junction",
    "Guindy - Inner Ring Road": "Guindy_Inner_Ring_Road",
    // Pallavaram
    "Pallavaram - Main Road": "Pallavaram_Pallavaram_Main_Road",
    "Pallavaram - Sanatorium Road": "Pallavaram_Sanatorium_Road",
    "Pallavaram - Nagalkeni Road": "Pallavaram_Nagalkeni_Road",
    "Pallavaram - GST Road": "Pallavaram_GST_Road",
    "Pallavaram - Airport Road": "Pallavaram_Airport_Road",
    // Madhavaram
    "Madhavaram - High Road": "Madhavaram_High_Road",
    "Madhavaram - Milk Colony Road": "Madhavaram_Milk_Colony_Road",
    "Madhavaram - Redhills Road": "Madhavaram_Redhills_Road",
    "Madhavaram - Periyar Nagar": "Madhavaram_Periyar_Nagar",
    // Potheri
    "Potheri - GST Road": "Potheri_GST_Road",
    "Potheri - SRM University Road": "Potheri_SRM_University_Road",
    "Potheri - Guduvanchery Road": "Potheri_Guduvanchery_Road",
    // Kattankulathur
    "Kattankulathur - Main Road": "Kattankulathur_Main_Road",
    "Kattankulathur - SRM Campus Road": "Kattankulathur_SRM_Campus_Road",
    "Kattankulathur - Kelambakkam Road": "Kattankulathur_Kelambakkam_Road",
    // South
    "Adyar - Sardar Patel Road": "Adyar_Sardar_Patel_Road",
    "Adyar - Gandhi Nagar": "Adyar_Gandhi_Nagar",
    "Adyar - LB Road": "Adyar_LB_Road",
    "Besant Nagar - 4th Main Road": "Besant_Nagar_4th_Main_Road",
    "Velachery - Main Road": "Velachery_Main_Road",
    "Velachery - Inner Ring Road": "Velachery_Inner_Ring_Road",
    "Velachery - 100 Feet Road": "Velachery_100_Feet_Road",
    "OMR - Perungudi High Road": "OMR_Perungudi_High_Road",
    "OMR - Sholinganallur IT Park": "OMR_Sholinganallur_IT_Park",
    "OMR - Navalur Hiranandani": "OMR_Navalur_Hiranandani",
    "OMR - Siruseri SIPCOT": "OMR_Siruseri_SIPCOT",
    "OMR - Kottivakkam Beach Road": "OMR_Kottivakkam_Beach_Road",
    "ECR - Thiruvanmiyur South Mada": "ECR_Thiruvanmiyur_South_Mada_Street",
    "ECR - Neelankarai Beach Road": "ECR_Neelankarai_Beach_Road",
    "Medavakkam - Main Road": "Medavakkam_Main_Road",
    "Tambaram - GST Road": "Tambaram_West_GST_Road",
    // West
    "Porur - Mount Poonamallee Road": "Porur_Mount_Poonamallee_Road",
    "Vadapalani - Arcot Road": "Vadapalani_Arcot_Road",
    "Vadapalani - 100 Feet Road": "Vadapalani_100_Feet_Road",
    "Mogappair East - Collector Nagar": "Mogappair_East_Collector_Nagar",
    "Ambattur - Industrial Estate Road": "Ambattur_Industrial_Estate_Road",
    "Valasaravakkam - Arcot Road": "Valasaravakkam_Arcot_Road",
    // North
    "Anna Nagar - Shanti Colony": "Anna_Nagar_Shanti_Colony",
    "Anna Nagar - 6th Avenue": "Anna_Nagar_6th_Avenue",
    "Anna Nagar - Blue Star": "Anna_Nagar_Blue_Star",
    "Kolathur - Retteri Junction": "Kolathur_Retteri_Junction",
    "Perambur - Railway Station Road": "Perambur_Railway_Station_Road",
    "Sowcarpet - Mint Street": "Sowcarpet_Mint_Street",
    "Parrys - Broadway Main Road": "Parrys_Broadway_Main_Road",
    "Royapuram - Main Road": "Royapuram_Main_Road",
};

const ALL_LOCATIONS = Object.keys(locationMap);

// Area price reference (₹/sqft for sidebar list display)
const AREA_BASE_PRICE = {
    "Nungambakkam": 25000, "Alwarpet": 24000, "T Nagar": 22000, "Gopalapuram": 22000,
    "Mylapore": 19000, "Adyar": 19000, "Guindy": 18000, "KK Nagar": 19500,
    "Kodambakkam": 18500, "Royapettah": 17500, "Besant Nagar": 21000,
    "Koyambedu": 12000, "Virugambakkam": 11500, "Velachery": 11000, "Vadapalani": 15000,
    "Ramapuram": 10500, "Washermanpet": 12500, "OMR": 9000, "ECR": 15000,
    "Anna Nagar": 19500, "Sowcarpet": 20000, "Parrys": 18500, "Porur": 8500,
    "Mogappair": 9000, "Valasaravakkam": 10500, "Ambattur": 7000,
    "Pallavaram": 8500, "Madhavaram": 7800, "Kolathur": 7500, "Perambur": 8500,
    "Royapuram": 8500, "Medavakkam": 6500, "Tambaram": 5200,
    "Potheri": 3500, "Kattankulathur": 4200, "Tondiarpet": 7200,
};

// ── DOMContentLoaded ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

    // --- Sidebar nav ---
    document.querySelectorAll('.nav-item[data-section]').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            showSection(item.dataset.section);
        });
    });

    // Sidebar toggle (mobile)
    const sidebar = document.getElementById('sidebar');
    document.getElementById('sidebar-toggle').addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // ── Theme Toggle Wiring ──────────────────────────────────────
    const STORAGE_KEY = 'chennai_theme';
    const themeCheckbox = document.getElementById('theme-checkbox');
    const themeLabel = document.getElementById('theme-label');
    const toggleThumb = document.getElementById('toggle-thumb');
    const htmlEl = document.documentElement;

    function applyTheme(theme, animate = false) {
        htmlEl.setAttribute('data-theme', theme);
        localStorage.setItem(STORAGE_KEY, theme);
        const isLight = theme === 'light';
        themeCheckbox.checked = isLight;
        themeLabel.textContent = isLight ? 'Light' : 'Dark';
        toggleThumb.textContent = isLight ? '☀️' : '🌙';

        if (animate) {
            // Ripple splash effect
            const ripple = document.createElement('div');
            Object.assign(ripple.style, {
                position: 'fixed',
                top: '30px',
                right: '160px',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: isLight
                    ? 'radial-gradient(circle, #e0e7ff 0%, #c7d2fe 40%, transparent 70%)'
                    : 'radial-gradient(circle, #1a1d27 0%, #13151f 40%, transparent 70%)',
                transform: 'scale(1)',
                zIndex: '9999',
                pointerEvents: 'none',
                transition: 'transform 0.65s cubic-bezier(0.22,1,0.36,1), opacity 0.55s ease',
                opacity: '1',
            });
            document.body.appendChild(ripple);
            requestAnimationFrame(() => {
                ripple.style.transform = 'scale(280)';
                ripple.style.opacity = '0';
            });
            setTimeout(() => ripple.remove(), 700);

            // Re-render historical chart with new grid colors
            if (typeof renderHistoricalChart === 'function') renderHistoricalChart();
        }
    }

    // Sync initial toggle state
    const currentTheme = htmlEl.getAttribute('data-theme') || 'dark';
    applyTheme(currentTheme, false);

    themeCheckbox.addEventListener('change', () => {
        applyTheme(themeCheckbox.checked ? 'light' : 'dark', true);
    });

    // Also allow clicking the whole toggle label area
    document.getElementById('theme-toggle-wrap').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const next = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next, true);
        }
    });

    // Respond to OS theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem(STORAGE_KEY)) applyTheme(e.matches ? 'dark' : 'light', true);
    });

    // --- Topbar global search ---
    const globalSearch = document.getElementById('global-search');
    const searchResults = document.getElementById('search-results');
    globalSearch.addEventListener('input', () => {
        const q = globalSearch.value.trim().toLowerCase();
        if (q.length < 2) { searchResults.classList.remove('open'); return; }
        const matches = ALL_LOCATIONS.filter(l => l.toLowerCase().includes(q)).slice(0, 8);
        if (matches.length === 0) { searchResults.classList.remove('open'); return; }
        searchResults.innerHTML = matches.map(m =>
            `<div class="search-result-item" onclick="quickPredict('${m}')">${m}</div>`
        ).join('');
        searchResults.classList.add('open');
    });
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-box')) searchResults.classList.remove('open');
    });

    // --- Location input custom dropdown ---
    const locationInput = document.getElementById('location');
    const optContainer = document.getElementById('options-container');
    buildOptions(ALL_LOCATIONS);

    locationInput.addEventListener('input', () => {
        const q = locationInput.value.toLowerCase();
        const filtered = ALL_LOCATIONS.filter(l => l.toLowerCase().includes(q));
        buildOptions(filtered);
        optContainer.classList.add('open');
    });
    locationInput.addEventListener('focus', () => {
        buildOptions(ALL_LOCATIONS.filter(l => l.toLowerCase().includes(locationInput.value.toLowerCase())));
        optContainer.classList.add('open');
    });
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.custom-select-wrapper')) optContainer.classList.remove('open');
    });

    function buildOptions(list) {
        optContainer.innerHTML = list.slice(0, 50).map(l =>
            `<div class="option-item" onclick="selectLocation('${l.replace(/'/g, "\\'")}')">📍 ${l}</div>`
        ).join('');
    }

    // --- Prediction form ---
    const form = document.getElementById('prediction-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const displayLoc = locationInput.value;
        const internalLoc = locationMap[displayLoc] || displayLoc.replace(/ - /g, '_').replace(/ /g, '_');
        const sqft = parseInt(document.getElementById('sqft').value);
        const bhk = parseInt(document.getElementById('bhk').value);
        const age = parseInt(document.getElementById('age').value);

        document.getElementById('predict-text').textContent = 'Calculating…';
        document.getElementById('predict-spinner').style.display = 'block';

        try {
            const res = await fetch('http://127.0.0.1:5000/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ Location: internalLoc, Sqft: sqft, BHK: bhk, Age: age })
            });
            const result = await res.json();
            if (result.price) {
                showResult(result.price, sqft, internalLoc);
                fetchAlternatives({ Location: internalLoc, Sqft: sqft, BHK: bhk, Age: age }, result.price);
            } else {
                document.getElementById('price-output').textContent = '⚠ Error';
            }
        } catch {
            document.getElementById('price-output').textContent = 'Server offline';
        } finally {
            document.getElementById('predict-text').textContent = 'Calculate Valuation ⚡';
            document.getElementById('predict-spinner').style.display = 'none';
        }
    });

    // --- Area list sidebar widget ---
    populateAreaList();

    // --- Charts ---
    fetchHistorical();
    renderTrendChart();

    // --- Market avg chart ---
    renderAvgChart();

    // --- Famous projects (preload in background) ---
    loadProjects();
});

// ── Helper: show section ───────────────────────────────────────
function showSection(section) {
    const sectionMap = {
        'predict': '#section-predict',
        'alternatives': '#section-alternatives',
        'projects': '#section-projects',
        'growth': '#section-growth',
        'market': '#section-market',
        'areas': '#section-areas'
    };
    if (sectionMap[section]) {
        const el = document.querySelector(sectionMap[section]);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (section === 'projects') loadProjects();
}

// ── Helper: select from dropdown ──────────────────────────────
function selectLocation(name) {
    document.getElementById('location').value = name;
    document.getElementById('options-container').classList.remove('open');
}

// ── Quick predict from global search ──────────────────────────
function quickPredict(loc) {
    document.getElementById('global-search').value = loc;
    document.getElementById('search-results').classList.remove('open');
    selectLocation(loc);
    showSection('predict');
}

// ── Show result strip ──────────────────────────────────────────
function showResult(price, sqft, loc) {
    const strip = document.getElementById('result-strip');
    strip.style.display = 'grid';
    document.getElementById('price-output').textContent = '₹' + price.toLocaleString('en-IN');
    document.getElementById('price-per-sqft').textContent = '₹' + Math.round(price / sqft).toLocaleString('en-IN');

    const emi = (price * 8.5 / 12 / 100) / (1 - Math.pow(1 + 8.5 / 12 / 100, -240));
    document.getElementById('emi-value-display').textContent = '₹' + Math.round(emi).toLocaleString('en-IN');

    const ratings = {
        'Nungambakkam': 'Platinum A++', 'Alwarpet': 'Platinum A++',
        'T_Nagar': 'Platinum A+', 'Guindy': 'Gold A', 'KK_Nagar': 'Gold A',
        'Pallavaram': 'Silver B+', 'Potheri': 'Bronze C', 'Kattankulathur': 'Bronze C',
    };
    const area = loc.split('_')[0] + '_' + loc.split('_')[1];
    document.getElementById('rating-value').textContent = ratings[area] || 'Silver B+';
}

// ── Cheaper Alternatives ───────────────────────────────────────
async function fetchAlternatives(config, currentPrice) {
    const section = document.getElementById('section-alternatives');
    const altBody = document.getElementById('alt-body');
    const altNone = document.getElementById('alt-none');
    const altLoad = document.getElementById('alt-loading');
    const altSub = document.getElementById('alt-subtitle');

    section.style.display = 'block';
    altLoad.style.display = 'block';
    altBody.innerHTML = '';
    altNone.style.display = 'none';
    altSub.textContent = `Same config (${config.Sqft} sq.ft · ${config.BHK} BHK · ${config.Age}yr) — areas with lower price across Chennai`;

    try {
        const res = await fetch('http://127.0.0.1:5000/alternatives', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...config, current_price: currentPrice })
        });
        const data = await res.json();
        altLoad.style.display = 'none';

        if (!data.alternatives || data.alternatives.length === 0) {
            altNone.style.display = 'block'; return;
        }

        altBody.innerHTML = data.alternatives.map((a, i) => `
            <tr>
                <td><span class="rank-badge">${i + 1}</span></td>
                <td style="color:var(--text);font-weight:600;">📍 ${a.display_name}</td>
                <td style="color:var(--primary);font-weight:700;">₹${Number(a.price).toLocaleString('en-IN')}</td>
                <td>₹${Number(a.price_sqft).toLocaleString('en-IN')}</td>
                <td style="color:#10b981;font-weight:600;">₹${Number(a.savings).toLocaleString('en-IN')}</td>
                <td><span class="savings-pct">💰 ${a.savings_pct}%</span></td>
            </tr>
        `).join('');
        section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch {
        altLoad.style.display = 'none';
        altBody.innerHTML = `<tr><td colspan="6" style="color:var(--red);padding:12px;">⚠ Server offline</td></tr>`;
    }
}

// ── Populate Area List ─────────────────────────────────────────
function populateAreaList() {
    const list = document.getElementById('area-list');
    const count = document.getElementById('area-count');
    const entries = Object.entries(AREA_BASE_PRICE);
    count.textContent = entries.length + ' zones';
    list.innerHTML = entries.map(([name, price]) => `
        <div class="area-item" onclick="quickPredict('${name} - Main Road')">
            <span>📍 ${name}</span>
            <span class="area-price">₹${price.toLocaleString('en-IN')}/sqft</span>
        </div>
    `).join('');
}

// ── Year-wise Historical Chart ─────────────────────────────────
let historicalChart = null;
let historicalData = {};
let historicalYears = [];
let selectedAreas = new Set();

const PALETTE = [
    '#e879f9', '#7c6cfc', '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
    '#67e8f9', '#a3e635', '#fcd34d', '#f472b6', '#818cf8', '#34d399',
    '#fb923c', '#c4b5fd', '#86efac', '#fde68a', '#fca5a5', '#fdba74',
    '#6ee7b7', '#93c5fd', '#d8b4fe', '#5eead4', '#fef08a', '#fda4af',
    '#fed7aa', '#bae6fd', '#e9d5ff', '#d1fae5', '#fef3c7', '#fee2e2'
];

async function fetchHistorical() {
    try {
        const res = await fetch('http://127.0.0.1:5000/historical');
        const data = await res.json();
        historicalYears = data.years;
        historicalData = data.areas;
        const defaults = ['Nungambakkam', 'T Nagar', 'Adyar', 'OMR Sholinganallur', 'Anna Nagar', 'Velachery'];
        selectedAreas = new Set(defaults.filter(d => historicalData[d]));
        buildFilterChips();
        renderHistoricalChart();
    } catch (err) { console.error('Historical fetch error', err); }
}

function buildFilterChips() {
    const container = document.getElementById('area-filter-chips');
    container.innerHTML = '';
    Object.keys(historicalData).forEach((area, i) => {
        const chip = document.createElement('span');
        chip.className = 'hist-chip' + (selectedAreas.has(area) ? ' active' : '');
        chip.style.setProperty('--chip-color', PALETTE[i % PALETTE.length]);
        chip.textContent = area;
        chip.addEventListener('click', () => {
            if (selectedAreas.has(area)) { selectedAreas.delete(area); chip.classList.remove('active'); }
            else { selectedAreas.add(area); chip.classList.add('active'); }
            renderHistoricalChart();
        });
        container.appendChild(chip);
    });
    document.getElementById('select-all-btn').onclick = () => {
        Object.keys(historicalData).forEach((a, i) => selectedAreas.add(a));
        container.querySelectorAll('.hist-chip').forEach(c => c.classList.add('active'));
        renderHistoricalChart();
    };
    document.getElementById('clear-all-btn').onclick = () => {
        selectedAreas.clear();
        container.querySelectorAll('.hist-chip').forEach(c => c.classList.remove('active'));
        renderHistoricalChart();
    };
}

function renderHistoricalChart() {
    const ctx = document.getElementById('historicalChart');
    if (!ctx) return;
    // Guard: no data loaded yet (server offline) → don't render an empty chart
    if (!historicalYears.length || !Object.keys(historicalData).length) return;

    const areaKeys = Object.keys(historicalData).filter(a => selectedAreas.has(a));
    if (historicalChart) historicalChart.destroy();

    // Read theme-aware colors from CSS variables
    const styles = getComputedStyle(document.documentElement);
    const gridColor = styles.getPropertyValue('--chart-grid').trim() || 'rgba(255,255,255,0.04)';
    const tickColor = styles.getPropertyValue('--chart-tick').trim() || '#6b7280';
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const ttBg = isDark ? 'rgba(30,33,53,0.97)' : 'rgba(255,255,255,0.97)';
    const ttTitle = isDark ? '#e8eaf0' : '#1a1d27';
    const ttBody = isDark ? '#9ca3af' : '#475569';

    historicalChart = new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
            labels: historicalYears,
            datasets: areaKeys.map((area) => ({
                label: area,
                data: historicalData[area],
                borderColor: PALETTE[Object.keys(historicalData).indexOf(area) % PALETTE.length],
                backgroundColor: 'transparent',
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4,
                tension: 0.4,
            }))
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: ttBg,
                    borderColor: 'rgba(124,108,252,0.3)',
                    borderWidth: 1,
                    titleColor: ttTitle,
                    bodyColor: ttBody,
                    padding: 12,
                    callbacks: { label: c => `${c.dataset.label}: ₹${c.parsed.y.toLocaleString('en-IN')}/sqft` }
                }
            },
            scales: {
                x: {
                    ticks: { color: tickColor, font: { size: 11 } },
                    grid: { color: gridColor }
                },
                y: {
                    ticks: { color: tickColor, callback: v => '₹' + v.toLocaleString('en-IN'), font: { size: 11 } },
                    grid: { color: gridColor },
                    title: { display: true, text: '₹ per sq.ft', color: tickColor, font: { size: 11 } }
                }
            }
        }
    });
}

// ── Market Avg Bar Chart ───────────────────────────────────────
function renderAvgChart() {
    const ctx = document.getElementById('avgPriceChart').getContext('2d');
    const areas = Object.entries(AREA_BASE_PRICE).sort((a, b) => b[1] - a[1]).slice(0, 12);
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: areas.map(([n]) => n),
            datasets: [{
                label: '₹/sqft',
                data: areas.map(([, v]) => v),
                backgroundColor: areas.map((_, i) => PALETTE[i % PALETTE.length] + 'cc'),
                borderColor: areas.map((_, i) => PALETTE[i % PALETTE.length]),
                borderWidth: 1,
                borderRadius: 6,
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(30,33,53,0.95)',
                    callbacks: { label: ctx => '₹' + ctx.parsed.y.toLocaleString('en-IN') + '/sqft' }
                }
            },
            scales: {
                x: { ticks: { color: '#6b7280', font: { size: 9 } }, grid: { display: false } },
                y: { ticks: { color: '#6b7280', callback: v => '₹' + v / 1000 + 'k', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.04)' } }
            }
        }
    });
}

// ── Trend sparkline ────────────────────────────────────────────
function renderTrendChart() {
    const ctx = document.getElementById('trendChart').getContext('2d');
    const areas = Object.entries(AREA_BASE_PRICE).sort((a, b) => b[1] - a[1]);
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: areas.map(([n]) => n.split(' ')[0]),
            datasets: [{
                data: areas.map(([, v]) => v),
                borderColor: '#7c6cfc',
                backgroundColor: 'rgba(124,108,252,0.08)',
                fill: true,
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.4,
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { display: false }, tooltip: {
                    backgroundColor: 'rgba(30,33,53,0.95)',
                    callbacks: { label: ctx => '₹' + ctx.parsed.y.toLocaleString('en-IN') + '/sqft' }
                }
            },
            scales: {
                x: { display: false },
                y: { display: false }
            }
        }
    });
}

// ── Famous Projects ──────────────────────────────────────────────────────────
const PROJ_GRADIENTS = [
    'linear-gradient(90deg,#7c6cfc,#e879f9)',
    'linear-gradient(90deg,#3b82f6,#7c6cfc)',
    'linear-gradient(90deg,#10b981,#3b82f6)',
    'linear-gradient(90deg,#f59e0b,#ef4444)',
    'linear-gradient(90deg,#ec4899,#f59e0b)',
    'linear-gradient(90deg,#67e8f9,#3b82f6)',
];

// Built-in fallback so the section works even when Flask is offline
const FALLBACK_PROJECTS = {
    'Nungambakkam': [
        { name: 'Altis Palacio Court', builder: 'Altis Properties', bhk: '3,4 BHK', status: 'Ready 2024', price_sqft: 24000 },
        { name: 'Navins Aum Griha', builder: 'Navins Housing', bhk: '3,4 BHK', status: '2027', price_sqft: 23500 },
        { name: 'Lancor Homeleigh', builder: 'Lancor Holdings', bhk: '2,3 BHK', status: '2026', price_sqft: 22500 },
        { name: 'Voora Beckford', builder: 'Voora Properties', bhk: '3 BHK', status: '2026', price_sqft: 22000 },
        { name: 'Altitude Art Lynwood', builder: 'Altitude Developers', bhk: '3,4 BHK', status: '2026', price_sqft: 23000 },
    ],
    'Alwarpet': [
        { name: 'KG Montage', builder: 'KG Builders', bhk: '3,4 BHK', status: '2030', price_sqft: 25000 },
        { name: 'Harmony Sumitra', builder: 'Harmony', bhk: '3 BHK', status: '2027', price_sqft: 24000 },
        { name: 'Sreshta Golden Pearl', builder: 'Sreshta Builders', bhk: '3,4 BHK', status: '2030', price_sqft: 24500 },
        { name: 'Baashyaam Elysium', builder: 'Baashyaam Constructions', bhk: '3 BHK', status: '2026', price_sqft: 23500 },
        { name: 'Radiance Bel Air', builder: 'Radiance Realty', bhk: '3,4 BHK', status: '2026', price_sqft: 24000 },
    ],
    'T Nagar': [
        { name: 'TVS Emerald Light House', builder: 'TVS Emerald', bhk: '2,3 BHK', status: '2025', price_sqft: 21000 },
        { name: 'Casagrand Ebony', builder: 'Casagrand', bhk: '2,3,4 BHK', status: '2026', price_sqft: 22000 },
        { name: 'Prestige Silver Springs', builder: 'Prestige Group', bhk: '3,4 BHK', status: '2026', price_sqft: 23000 },
        { name: 'Urban Marvellous', builder: 'Urban Tree', bhk: '2,3 BHK', status: '2026', price_sqft: 20500 },
        { name: 'Appaswamy Altezza', builder: 'Appaswamy', bhk: '3 BHK', status: '2025', price_sqft: 21500 },
    ],
    'Mylapore': [
        { name: 'Ramaniyam Manidweepam', builder: 'Ramaniyam', bhk: '3,4 BHK', status: 'Luxury', price_sqft: 20000 },
        { name: 'Ramaniyam Bhagirathi', builder: 'Ramaniyam', bhk: '3 BHK', status: '2026', price_sqft: 19500 },
        { name: 'Casa Grande Pearl', builder: 'Casa Grande', bhk: '2,3 BHK', status: '2025', price_sqft: 18500 },
        { name: 'Annai Selvadhana Residency', builder: 'Annai Engineering', bhk: '2,3 BHK', status: '2026', price_sqft: 18000 },
        { name: 'Jayam Ashwini', builder: 'Jayam Foundation', bhk: '2,3 BHK', status: '2025', price_sqft: 17500 },
    ],
    'Adyar': [
        { name: 'Khurinji The Orchid', builder: 'Khurinji Homes', bhk: '3,4 BHK', status: '2025', price_sqft: 19500 },
        { name: 'Akshaya Vriksha', builder: 'Akshaya', bhk: '3 BHK', status: '2025', price_sqft: 20000 },
        { name: 'Navins Virtuoso', builder: 'Navins Housing', bhk: '3 BHK', status: '2026', price_sqft: 20500 },
        { name: 'Kriya Winchester', builder: 'Kriya', bhk: '3,4 BHK', status: '2026', price_sqft: 19000 },
        { name: 'Pushkar Brooksdale', builder: 'Pushkar Properties', bhk: '3,4 BHK', status: 'Ready 2024', price_sqft: 21000 },
    ],
    'Anna Nagar': [
        { name: 'Casagrand Avanue', builder: 'Casagrand', bhk: '2,3 BHK', status: '2025', price_sqft: 19500 },
        { name: 'Mahindra Luminare', builder: 'Mahindra Lifespaces', bhk: '3,4 BHK', status: '2026', price_sqft: 20000 },
        { name: 'Brigade Parkway', builder: 'Brigade Group', bhk: '2,3 BHK', status: '2025', price_sqft: 19000 },
        { name: 'Hiranandani Upscale', builder: 'Hiranandani', bhk: '3,4 BHK', status: '2026', price_sqft: 21000 },
        { name: 'DLF Garden City', builder: 'DLF', bhk: '3,4 BHK', status: '2026', price_sqft: 20000 },
    ],
    'Guindy': [
        { name: 'Appaswamy Parkhouse Mews', builder: 'Appaswamy', bhk: '3,4 BHK', status: 'Ready 2025', price_sqft: 18500 },
        { name: 'Puravankara Purva Somerset House', builder: 'Puravankara', bhk: '3,4 BHK', status: 'Ready', price_sqft: 19000 },
        { name: 'VGN Fairmont', builder: 'VGN', bhk: '2,3,4 BHK', status: 'Partial Ready', price_sqft: 18000 },
        { name: 'VGN Richmond Towers', builder: 'VGN', bhk: '2,3 BHK', status: '2027', price_sqft: 17500 },
        { name: 'Appaswamy Malkoha', builder: 'Appaswamy', bhk: '3,4 BHK', status: '2026', price_sqft: 17500 },
    ],
    'KK Nagar': [
        { name: 'Ramaniyam Akshayam', builder: 'Ramaniyam', bhk: '2,3 BHK', status: 'Under Const.', price_sqft: 19000 },
        { name: 'Harmony Vruksha', builder: 'Harmony', bhk: '2,3 BHK', status: 'Under Const.', price_sqft: 18500 },
        { name: 'Hitech Royala Nagar', builder: 'Hitech', bhk: '2 BHK', status: '2025', price_sqft: 18000 },
        { name: 'Lakshmi Alcea', builder: 'Lakshmi Builders', bhk: '2,3 BHK', status: '2026', price_sqft: 18000 },
        { name: 'Pearl Ishaan', builder: 'Pearl', bhk: '2,3 BHK', status: 'Under Const.', price_sqft: 17500 },
    ],
    'Velachery': [
        { name: 'DLF Aponia', builder: 'DLF', bhk: '3,4 BHK', status: '2026', price_sqft: 12000 },
        { name: 'Mahindra Aqualily', builder: 'Mahindra Lifespaces', bhk: '2,3 BHK', status: '2025', price_sqft: 11500 },
        { name: 'Casagrand Primera', builder: 'Casagrand', bhk: '2,3 BHK', status: '2025', price_sqft: 11000 },
        { name: 'VGN Destiny', builder: 'VGN', bhk: '2,3 BHK', status: 'Ready', price_sqft: 10500 },
        { name: 'Olympia Jayanthi', builder: 'Olympia', bhk: '2,3 BHK', status: 'Ready', price_sqft: 10000 },
    ],
    'Pallavaram': [
        { name: 'Prestige Pallavaram Gardens', builder: 'Prestige Group', bhk: '2,3,4 BHK', status: '2025 · 21.84 acres', price_sqft: 9000 },
        { name: 'TVS Emerald Jardin', builder: 'TVS Emerald', bhk: '2,3 BHK', status: '2026', price_sqft: 8800 },
        { name: 'Casagrand Supremus', builder: 'Casagrand', bhk: '2,3 BHK', status: '2025', price_sqft: 8500 },
        { name: 'Brigade Cornerstone', builder: 'Brigade Group', bhk: '2,3 BHK', status: '2025', price_sqft: 8200 },
        { name: 'Olympia Clover', builder: 'Olympia Group', bhk: '2,3 BHK', status: '2025', price_sqft: 7800 },
    ],
    'Madhavaram': [
        { name: 'Prestige Madhavaram', builder: 'Prestige Group', bhk: '1,2,3 BHK', status: 'Pre-launch', price_sqft: 8000 },
        { name: 'Srie Vaare Aishwariyam', builder: 'Srie Vaare', bhk: '2,3 BHK', status: '2026', price_sqft: 7800 },
        { name: 'Radiance Solitaire', builder: 'Radiance Realty', bhk: '2,3,4 BHK', status: '2028', price_sqft: 7500 },
        { name: 'Evita Homes Madhavaram', builder: 'Evita Homes', bhk: '2,3 BHK', status: 'New 2025', price_sqft: 7200 },
        { name: 'Sidharth Crown', builder: 'Sidharth', bhk: '1,2,3 BHK', status: 'Under Const.', price_sqft: 7000 },
    ],
    'Koyambedu': [
        { name: 'Tulive Grandezza', builder: 'Tulive', bhk: '3,5 BHK', status: '2025', price_sqft: 13000 },
        { name: 'Shriram Koyambedu', builder: 'Shriram Properties', bhk: '2,3 BHK', status: 'Pre-launch', price_sqft: 12500 },
        { name: 'Traventure Altitude 9', builder: 'Traventure', bhk: '3 BHK', status: 'Under Const.', price_sqft: 12500 },
        { name: 'Appaswamy Skylon', builder: 'Appaswamy', bhk: '2,3 BHK', status: 'Under Const.', price_sqft: 12000 },
        { name: 'Marutham Neptune', builder: 'Marutham', bhk: '2,3 BHK', status: 'Under Const.', price_sqft: 11500 },
    ],
    'Kodambakkam': [
        { name: 'Ceebros Boulevard', builder: 'Ceebros', bhk: '3,4 BHK', status: '2026', price_sqft: 20000 },
        { name: 'Radiance Empress', builder: 'Radiance Realty', bhk: '3 BHK', status: '2026', price_sqft: 19000 },
        { name: 'Casagrand Zenith', builder: 'Casagrand', bhk: '2,3 BHK', status: '2025', price_sqft: 18500 },
        { name: 'BBCL Atrium', builder: 'BBCL', bhk: '2,3 BHK', status: '2025', price_sqft: 18000 },
        { name: 'VGN Arcot Enclave', builder: 'VGN', bhk: '2,3 BHK', status: '2025', price_sqft: 17500 },
    ],
    'Virugambakkam': [
        { name: 'Brigade Orchards West', builder: 'Brigade Group', bhk: '2,3 BHK', status: '2026', price_sqft: 12000 },
        { name: 'Casagrand Bloom', builder: 'Casagrand', bhk: '2,3 BHK', status: '2025', price_sqft: 11500 },
        { name: 'Appaswamy Green Glen', builder: 'Appaswamy', bhk: '2,3 BHK', status: 'Under Const.', price_sqft: 11500 },
        { name: 'Olympia Platina', builder: 'Olympia Group', bhk: '2,3 BHK', status: '2025', price_sqft: 11000 },
        { name: 'Akshaya Today', builder: 'Akshaya', bhk: '2,3 BHK', status: 'Ready', price_sqft: 10500 },
    ],
    'Ramapuram': [
        { name: 'Appaswamy The Broadstone', builder: 'Appaswamy', bhk: '3 BHK', status: '2025', price_sqft: 11000 },
        { name: 'Voora Westside', builder: 'Voora Properties', bhk: '2,3 BHK', status: '2026', price_sqft: 10500 },
        { name: 'Casagrand Osaka', builder: 'Casagrand', bhk: '2,3 BHK', status: '2025', price_sqft: 10000 },
        { name: 'Hitech Royal', builder: 'Hitech', bhk: '2 BHK', status: '2025', price_sqft: 9500 },
        { name: 'Hitech Serene Block 1', builder: 'Hitech', bhk: '2 BHK', status: 'Ready', price_sqft: 9200 },
    ],
    'OMR': [
        { name: 'Hiranandani Parks', builder: 'Hiranandani', bhk: '3,4 BHK', status: 'Ready', price_sqft: 10000 },
        { name: 'Casagrand Supremo', builder: 'Casagrand', bhk: '2,3 BHK', status: '2025', price_sqft: 9500 },
        { name: 'Brigade Xanadu', builder: 'Brigade Group', bhk: '2,3 BHK', status: 'Ready', price_sqft: 9000 },
        { name: 'Godrej Reflections', builder: 'Godrej Properties', bhk: '2,3 BHK', status: '2025', price_sqft: 8800 },
        { name: 'Shriram Serenity', builder: 'Shriram Properties', bhk: '2,3 BHK', status: '2025', price_sqft: 8500 },
    ],
    'Potheri': [
        { name: 'Jains Avalon Springs', builder: 'Jains', bhk: '2,3 BHK', status: 'Ready', price_sqft: 4000 },
        { name: 'i5 GST Villas', builder: 'i5 Homes', bhk: 'Villas', status: 'Under Const.', price_sqft: 5000 },
        { name: 'Vainavi Crystal Garden', builder: 'Vainavi', bhk: 'Villas', status: 'Under Const.', price_sqft: 4500 },
        { name: 'Sri Sakthi Nagar Plots', builder: 'Sri Sakthi', bhk: 'Plots', status: 'Ready 2025', price_sqft: 3200 },
        { name: 'VSBN Kumaran Nagar', builder: 'VSBN', bhk: 'Plots', status: 'Ready 2025', price_sqft: 3000 },
    ],
    'Kattankulathur': [
        { name: 'SRM Green Valley', builder: 'SRM Group', bhk: '2,3 BHK', status: '2025', price_sqft: 5000 },
        { name: 'Casagrand Thrissur', builder: 'Casagrand', bhk: '2,3 BHK', status: '2026', price_sqft: 4500 },
        { name: 'Chennai Gate Township', builder: 'Chennai Gate', bhk: 'Plots & Apts', status: 'Ready', price_sqft: 3800 },
        { name: 'Iyra Amara', builder: 'Iyra', bhk: 'Plots', status: 'Ready', price_sqft: 3500 },
        { name: 'Seshas MM City', builder: 'Seshas', bhk: 'Plots', status: 'Ready', price_sqft: 3200 },
    ],
    'Washermanpet': [
        { name: 'Emaar Grace', builder: 'Emaar', bhk: '2,3 BHK', status: 'Under Const.', price_sqft: 12500 },
        { name: 'Voora Oswal Gardens 2', builder: 'Voora', bhk: '2,3 BHK', status: 'Ready 2024', price_sqft: 12000 },
        { name: 'Prince Village Phase 1', builder: 'Prince Foundations', bhk: '2 BHK', status: 'Ready', price_sqft: 11500 },
        { name: 'SPR Osian Heights', builder: 'SPR', bhk: '2,3 BHK', status: 'Ready', price_sqft: 11000 },
        { name: 'GK Sabareesh', builder: 'GK Builders', bhk: '2 BHK', status: 'Ready', price_sqft: 11000 },
    ],
};

let allProjects = null;

async function loadProjects() {
    // Guard: elements must exist
    const tabsEl = document.getElementById('proj-tabs');
    const gridEl = document.getElementById('proj-grid');
    if (!tabsEl || !gridEl) return;

    // If already loaded, just render
    if (allProjects) { buildProjectTabs(); showProjectsForArea(Object.keys(allProjects)[0]); return; }

    // Show loading state
    gridEl.innerHTML = '<p style="color:var(--text-muted);padding:8px 0;">⏳ Loading projects…</p>';

    try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 5000);
        const res = await fetch('http://127.0.0.1:5000/projects', { signal: ctrl.signal });
        clearTimeout(tid);
        const data = await res.json();
        allProjects = data.projects;
        console.log('[Projects] Server loaded:', Object.keys(allProjects).length, 'areas');
    } catch {
        // Server offline or timed out → use built-in fallback silently
        allProjects = FALLBACK_PROJECTS;
        console.log('[Projects] Using fallback data:', Object.keys(allProjects).length, 'areas');
    }

    buildProjectTabs();
    const firstArea = Object.keys(allProjects)[0];
    showProjectsForArea(firstArea);
}

function buildProjectTabs() {
    const tabs = document.getElementById('proj-tabs');
    if (!tabs) return;
    tabs.innerHTML = '';
    Object.keys(allProjects).forEach(area => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'proj-tab';
        btn.textContent = area;
        btn.onclick = () => showProjectsForArea(area);
        tabs.appendChild(btn);
    });
}

function showProjectsForArea(area) {
    const grid = document.getElementById('proj-grid');
    if (!grid || !allProjects) return;

    // Active tab styling
    document.querySelectorAll('.proj-tab').forEach(t =>
        t.classList.toggle('active', t.textContent === area));

    const projects = allProjects[area] || [];
    if (!projects.length) { grid.innerHTML = '<p style="color:var(--text-muted);">No projects for this area.</p>'; return; }

    grid.innerHTML = projects.map((p, i) => {
        const statusClass = p.status.toLowerCase().includes('ready') ? 'green'
            : p.status.toLowerCase().includes('launch') ? 'orange' : '';
        return `
        <div class="proj-card" style="--card-gradient:${PROJ_GRADIENTS[i % PROJ_GRADIENTS.length]};">
            <div class="proj-name">${p.name}</div>
            <div class="proj-builder">🏗 ${p.builder}</div>
            <div class="proj-meta">
                <span class="proj-badge">${p.bhk}</span>
                <span class="proj-badge ${statusClass}">${p.status}</span>
            </div>
            <div class="proj-price">₹${p.price_sqft.toLocaleString('en-IN')}<span>/sq.ft</span></div>
        </div>`;
    }).join('');
}

// (showSection already handles 'projects' — see its definition above)
