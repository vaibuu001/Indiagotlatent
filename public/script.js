const navbarToggle = document.querySelector('.navbar-toggle');
const navbarMenu = document.querySelector('.navbar-menu');

navbarToggle.addEventListener('click', () => {
    navbarToggle.classList.toggle('active');
    navbarMenu.classList.toggle('active');
});

// Global variables
let allVideos = [];
let currentVideo = null;
let videosPerPage = 8;
let currentPage = 1;

// API Configuration
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3001/api'  // Local development
    : 'https://iiglapi.watchtvs.live/api'; // Production
const VIDEOS_ENDPOINT = '/videos';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Track page view
    if (typeof gtag !== 'undefined') {
        gtag('event', 'page_view', {
            page_title: 'India\'s Got Latent - Homepage',
            page_location: window.location.href
        });
    }
    
    // Load videos when page loads
    loadVideos();
    
    // Set up smooth scrolling
    setupSmoothScrolling();
}

// Load videos from API
async function loadVideos() {
    try {
        showLoading(true);
        showError(false);
        
        const response = await fetch(API_BASE_URL + VIDEOS_ENDPOINT);
        if (!response.ok) {
            throw new Error('Failed to fetch videos');
        }
        
        const data = await response.json();
        allVideos = data.videos || data;
        renderVideos();
        showLoading(false);
        
    } catch (error) {
        console.error('Error loading videos:', error);
        showError(true);
        showLoading(false);
    }
}

// Render videos in the grid (showing only first 4 on homepage)
function renderVideos() {
    const videoGrid = document.getElementById('video-grid');
    
    // Show only first 4 videos on homepage (like React project)
    const videosToShow = allVideos.slice(0, 4);
    
    videoGrid.innerHTML = '';
    
    videosToShow.forEach((video) => {
        const videoCard = createVideoCard(video);
        videoGrid.appendChild(videoCard);
    });
    
    videoGrid.classList.remove('hidden');
}

// Create a video card element (matching React VideoCard component)
function createVideoCard(video) {
    // Extract episode number from title (e.g., "EP10" -> "10")
    const episodeMatch = video.title.match(/EP(\d+)/i);
    const episodeNumber = episodeMatch ? episodeMatch[1] : '';
    
    const card = document.createElement('div');
    card.className = 'video-card group';
    
    // Add click tracking
    card.addEventListener('click', function() {
        if (typeof gtag !== 'undefined') {
            gtag('event', 'video_click', {
                video_title: video.title,
                video_id: video.id,
                episode_number: episodeNumber
            });
        }
    });
    
    card.innerHTML = `
        <a href="video.html?id=${video.id}" class="block overflow-hidden rounded-lg bg-secondary hover:bg-opacity-80 transition-all duration-300">
            <div class="relative">
                ${episodeNumber ? `
                <div class="episode-badge">
                    #${episodeNumber}
                </div>
                ` : ''}
                
                <div class="video-thumbnail">
                    <img 
                        src="${video.thumbnail}" 
                        alt="${video.title}" 
                        loading="lazy"
                        class="w-full h-full object-cover"
                    />
                </div>
                
                <div class="video-info">
                    ${episodeNumber ? `
                    <div class="episode-number">
                        Episode ${episodeNumber}
                    </div>
                    ` : ''}
                    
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

// Setup smooth scrolling
function setupSmoothScrolling() {
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// Scroll to episodes section
function scrollToEpisodes() {
    const episodesSection = document.getElementById('episodes');
    episodesSection.scrollIntoView({ behavior: 'smooth' });
}
