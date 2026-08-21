// Mengambil data dari Jikan API
async function fetchAnime() {
  const container = document.getElementById('anime-container');
  
  try {
    const response = await fetch('https://api.jikan.moe/v4/top/anime?limit=8');
    const result = await response.json();
    const animeList = result.data;

    // Bersihkan teks loading
    container.innerHTML = '';

    // Tampilkan data ke HTML
    animeList.forEach(anime => {
      const card = document.createElement('div');
      card.className = 'anime-card';
      card.innerHTML = `
        <img src="${anime.images.jpg.image_url}" alt="${anime.title}">
        <h3>${anime.title}</h3>
        <p>⭐ ${anime.score || 'N/A'}</p>
      `;
      container.appendChild(card);
    });
  } catch (error) {
    container.innerHTML = '<p>Gagal memuat data anime.</p>';
    console.error(error);
  }
}

// Jalankan fungsi
fetchAnime();