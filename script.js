const BASE_URL = 'https://api.jikan.moe/v4';

let currentPage = 1;
let currentQuery = '';
let currentFilter = 'top';
let isFetching = false;

// DOM Elements
const animeContainer = document.getElementById('animeContainer');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const sectionTitle = document.getElementById('sectionTitle');
const statusMessage = document.getElementById('statusMessage');
const logoBtn = document.getElementById('logoBtn');
const animeModal = document.getElementById('animeModal');
const modalBody = document.getElementById('modalBody');
const closeModal = document.getElementById('closeModal');
const filterBtns = document.querySelectorAll('.nav-filter');

const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const pageNumDisplay = document.getElementById('pageNum');

// Fetch Handler
async function fetchJikan(endpoint) {
  if (isFetching) return null;
  isFetching = true;
  showLoading();

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`);
    if (res.status === 429) throw new Error('Request terlalu cepat. Tunggu sebentar...');
    if (!res.ok) throw new Error('Gagal mengambil data dari server.');
    return await res.json();
  } catch (err) {
    showError(err.message);
    return null;
  } finally {
    setTimeout(() => { isFetching = false; }, 800);
  }
}

// Load Content Berdasarkan Filter Top/Airing/Populer
async function loadFilteredAnime(filterType, page = 1) {
  currentQuery = '';
  currentFilter = filterType;
  currentPage = page;

  let endpoint = `/top/anime?page=${page}&limit=12`;
  if (filterType === 'airing') endpoint = `/top/anime?filter=airing&page=${page}&limit=12`;
  if (filterType === 'upcoming') endpoint = `/top/anime?filter=upcoming&page=${page}&limit=12`;
  if (filterType === 'bypopularity') endpoint = `/top/anime?filter=bypopularity&page=${page}&limit=12`;

  const titles = {
    top: "Top Anime Terbaru",
    airing: "Anime Ongoing (Airing)",
    upcoming: "Anime Mendatang (Upcoming)",
    bypopularity: "Anime Terpopuler"
  };
  sectionTitle.textContent = `${titles[filterType]} - Hal ${page}`;

  const data = await fetchJikan(endpoint);
  if (data && data.data) {
    renderGrid(data.data);
    updatePagination(data.pagination);
  }
}

// Search Anime
async function searchAnime(query, page = 1) {
  if (!query.trim()) return;
  currentQuery = query;
  currentPage = page;
  sectionTitle.textContent = `Hasil Pencarian: "${query}" - Hal ${page}`;

  const data = await fetchJikan(`/anime?q=${encodeURIComponent(query)}&page=${page}&limit=12`);
  if (data && data.data) {
    if (data.data.length === 0) {
      showError("Anime tidak ditemukan.");
      updatePagination(null);
      return;
    }
    renderGrid(data.data);
    updatePagination(data.pagination);
  }
}

// Render Grid Kartu Ala Samehadaku
function renderGrid(animeList) {
  statusMessage.textContent = '';
  animeContainer.innerHTML = '';

  animeList.forEach(anime => {
    const img = anime.images?.jpg?.large_image_url || 'https://via.placeholder.com/225x320';
    const title = anime.title || 'Unknown Title';
    const score = anime.score ? `★ ${anime.score}` : '★ N/A';
    const type = anime.type || 'TV';
    const status = anime.status === 'Currently Airing' ? 'Ongoing' : 'Completed';

    const card = document.createElement('div');
    card.classList.add('anime-card');
    card.innerHTML = `
      <div class="poster-wrapper">
        <img src="${img}" alt="${title}">
        <span class="badge-type">${type}</span>
        <span class="badge-score">${score}</span>
      </div>
      <div class="anime-info">
        <h3 class="anime-title">${title}</h3>
        <div class="anime-sub">
          <span>${status}</span>
          <span>${anime.episodes ? anime.episodes + ' Ep' : '?'}</span>
        </div>
      </div>
    `;

    card.addEventListener('click', () => showDetail(anime));
    animeContainer.appendChild(card);
  });
}

// Modal Detail Popup
function showDetail(anime) {
  const genres = anime.genres ? anime.genres.map(g => g.name).join(', ') : '-';
  const synopsis = anime.synopsis || 'Belum ada sinopsis.';

  modalBody.innerHTML = `
    <div class="modal-detail">
      <div class="modal-detail-header">
        <img src="${anime.images?.jpg?.large_image_url}" alt="${anime.title}">
        <div>
          <h2 style="color: #e50914; font-size: 1.2rem;">${anime.title}</h2>
          <p style="color: #777; font-size: 0.8rem; margin-bottom: 0.8rem;">${anime.title_japanese || ''}</p>
          <p style="font-size: 0.85rem;"><strong>Skor:</strong> ★ ${anime.score || 'N/A'}</p>
          <p style="font-size: 0.85rem;"><strong>Tipe:</strong> ${anime.type}</p>
          <p style="font-size: 0.85rem;"><strong>Status:</strong> ${anime.status}</p>
          <p style="font-size: 0.85rem;"><strong>Episode:</strong> ${anime.episodes || 'N/A'}</p>
          <p style="font-size: 0.85rem;"><strong>Genre:</strong> ${genres}</p>
        </div>
      </div>
      <div style="margin-top: 1rem; border-top: 1px solid #333; padding-top: 0.8rem;">
        <h3 style="font-size: 0.95rem; margin-bottom: 0.4rem; color: #ddd;">Sinopsis</h3>
        <p style="font-size: 0.85rem; line-height: 1.6; color: #aaa;">${synopsis}</p>
      </div>
    </div>
  `;

  animeModal.style.display = 'block';
}

// Helper Functions
function showLoading() {
  animeContainer.innerHTML = '';
  statusMessage.textContent = 'Memuat data anime...';
}

function showError(msg) {
  animeContainer.innerHTML = '';
  statusMessage.textContent = msg;
}

function updatePagination(pagination) {
  if (!pagination) {
    pageNumDisplay.textContent = 'Hal 1';
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    return;
  }
  pageNumDisplay.textContent = `Halaman ${currentPage} dari ${pagination.last_visible_page || 1}`;
  prevBtn.disabled = !pagination.has_previous_page || isFetching;
  nextBtn.disabled = !pagination.has_next_page || isFetching;
}

// Event Listeners
filterBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    filterBtns.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    searchInput.value = '';
    loadFilteredAnime(e.target.dataset.type, 1);
  });
});

searchBtn.addEventListener('click', () => searchAnime(searchInput.value.trim(), 1));
searchInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') searchAnime(searchInput.value.trim(), 1);
});

logoBtn.addEventListener('click', () => {
  searchInput.value = '';
  filterBtns.forEach(b => b.classList.remove('active'));
  filterBtns[0].classList.add('active');
  loadFilteredAnime('top', 1);
});

prevBtn.addEventListener('click', () => {
  if (currentPage > 1 && !isFetching) {
    const p = currentPage - 1;
    currentQuery ? searchAnime(currentQuery, p) : loadFilteredAnime(currentFilter, p);
  }
});

nextBtn.addEventListener('click', () => {
  if (!isFetching) {
    const p = currentPage + 1;
    currentQuery ? searchAnime(currentQuery, p) : loadFilteredAnime(currentFilter, p);
  }
});

closeModal.addEventListener('click', () => animeModal.style.display = 'none');
window.addEventListener('click', (e) => { if (e.target === animeModal) animeModal.style.display = 'none'; });

// Load Pertama kali
loadFilteredAnime('top', 1);