// Global variables
let allVideos = [];
let currentPage = 1;
let totalPages = 1;
let totalVideos = 0;
const VIDEOS_PER_PAGE = 8; // Show 8 videos per page for 3-page pagination

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeEpisodesPage();
});

function initializeEpisodesPage() {
    // Track page view
    if (typeof gtag !== 'undefined') {
        gtag('event', 'page_view', {
            page_title: 'India\'s Got Latent - All Episodes',
            page_location: window.location.href
        });
    }
    
    // Load videos when page loads
    loadVideos();
}

// API Configuration
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3001/api'  // Local development
    : 'https://iiglapi.watchtvs.live/api'; // Production

// Load videos from API with pagination
async function loadVideos(page = 1) {
    try {
        showLoading(true);
        showError(false);
        
        const response = await fetch(`${API_BASE_URL}/videos?page=${page}&limit=${VIDEOS_PER_PAGE}`);
        if (!response.ok) {
            throw new Error('Failed to fetch videos');
        }
        
        const data = await response.json();
        allVideos = data.videos || [];
        currentPage = data.pagination.currentPage;
        totalPages = data.pagination.totalPages;
        totalVideos = data.pagination.totalVideos;
        
        renderEpisodes();
        showLoading(false);
        
    } catch (error) {
        console.error('Error loading videos:', error);
        showError(true);
        showLoading(false);
    }
}

// Render episodes with server-side pagination
function renderEpisodes() {
    const videoGrid = document.getElementById('video-grid');
    const pagination = document.getElementById('pagination');
    
    videoGrid.innerHTML = '';
    
    // Render current page videos
    allVideos.forEach((video) => {
        const videoCard = createVideoCard(video);
        videoGrid.appendChild(videoCard);
    });
    
    // Update pagination with server-side data
    updatePagination(totalPages);
    
    videoGrid.classList.remove('hidden');
    pagination.classList.remove('hidden');
    
    // Reinitialize Lucide icons
    lucide.createIcons();
}

// Create a video card element (matching React VideoCard component)
function createVideoCard(video) {
    const card = document.createElement('div');
    card.className = 'video-card group';
    
    // Add click tracking
    card.addEventListener('click', function() {
        if (typeof gtag !== 'undefined') {
            gtag('event', 'video_click', {
                video_title: video.title,
                video_id: video.id,
                page: currentPage
            });
        }
    });
    
    card.innerHTML = `
        <a href="video.html?id=${video.id}" class="block overflow-hidden rounded-lg bg-secondary hover:bg-opacity-80 transition-all duration-300">
            <div class="relative">
                <div class="video-thumbnail">
                    <img 
                        src="${video.thumbnail}" 
                        alt="${video.title}" 
                        loading="lazy"
                        class="w-full h-full object-cover"
                    />
                </div>
                
                <div class="video-info">
                    <h2 class="video-title">
                        ${video.title}
                    </h2>
                    
                    <div class="video-meta">
                        <div class="video-author">
                            By Samay Raina
                        </div>
                        
                        <div class="video-size">
                            <i data-lucide="clock" class="icon"></i>
                            <span>${video.size}</span>
                        </div>
                    </div>
                </div>
            </div>
        </a>
    `;
    
    return card;
}

// Update pagination controls
function updatePagination(totalPages) {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const pageInfo = document.getElementById('page-info');
    
    pageInfo.textContent = `Page ${currentPage} of ${totalPages} (${totalVideos} total episodes)`;
    
    // Update button states
    if (currentPage === 1) {
        prevBtn.disabled = true;
        prevBtn.className = 'btn-secondary disabled';
    } else {
        prevBtn.disabled = false;
        prevBtn.className = 'btn-secondary';
    }
    
    if (currentPage === totalPages) {
        nextBtn.disabled = true;
        nextBtn.className = 'btn-primary disabled';
    } else {
        nextBtn.disabled = false;
        nextBtn.className = 'btn-primary';
    }
}

// Go to previous page
function goToPrevPage() {
    if (currentPage > 1) {
        loadVideos(currentPage - 1);
        window.scrollTo(0, 0);
    }
}

// Go to next page
function goToNextPage() {
    if (currentPage < totalPages) {
        loadVideos(currentPage + 1);
        window.scrollTo(0, 0);
    }
}



// Show/hide loading
function showLoading(show) {
    const loading = document.getElementById('loading');
    if (show) {
        loading.classList.remove('hidden');
    } else {
        loading.classList.add('hidden');
    }
}

// Show/hide error
function showError(show) {
    const error = document.getElementById('error');
    if (show) {
        error.classList.remove('hidden');
    } else {
        error.classList.add('hidden');
    }
}
