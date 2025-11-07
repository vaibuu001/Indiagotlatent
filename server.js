// server.js
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// --- CRITICAL SETUP CHECK ---
let allVideos = [];
const videosPath = path.join(__dirname, 'data', 'videos.json');

try {
    // 1. Attempt to load the JSON file synchronously
    const data = fs.readFileSync(videosPath, 'utf8');
    
    // 2. Attempt to parse the data
    allVideos = JSON.parse(data);

    if (!Array.isArray(allVideos) || allVideos.length === 0) {
        console.error("CRASH PREVENTION: Data file is empty or not an array.");
        // If data is invalid, we will proceed with an empty array to prevent a full crash.
    }

} catch (err) {
    console.error("--- SERVER CRASH DETECTED DURING INITIALIZATION ---");
    
    if (err.code === 'ENOENT') {
        console.error(`ERROR: Data file not found! Please ensure 'data/videos.json' exists at: ${videosPath}`);
    } else if (err instanceof SyntaxError) {
        console.error(`ERROR: Invalid JSON in 'videos.json'. Check for missing commas, unclosed brackets, or other syntax errors.`);
        console.error(`DETAILS: ${err.message}`);
    } else {
        console.error(`An unexpected file error occurred: ${err.message}`);
    }
    
    // Exit the process if a critical file dependency fails
    process.exit(1); 
}

// --- Configuration ---

// Set EJS as the templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));


// Utility function for pagination
function paginateVideos(videos, page, limit) {
    const totalVideos = videos.length;
    // Ensure page is a number and at least 1
    page = Math.max(1, parseInt(page) || 1);
    const totalPages = Math.ceil(totalVideos / limit);
    // Adjust page number if it exceeds total pages
    page = Math.min(page, totalPages) || 1;

    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    const paginatedVideos = videos.slice(startIndex, endIndex);

    return {
        videos: paginatedVideos,
        pagination: {
            currentPage: page,
            totalPages: totalPages,
            totalVideos: totalVideos
        }
    };
}


// --- Routes ---

// 1. Homepage Route (Renders home.ejs)
app.get('/', (req, res) => {
    // Show only the first 4 videos on the homepage
    const homeVideos = allVideos.slice(0, 4); 
    // NOTE: Express automatically infers the extension based on 'view engine', 
    // so using 'home' instead of 'home.ejs' is conventional.
    res.render('home', { 
        title: "India Got Latent - Home",
        videos: homeVideos,
        currentPage: 'home'
    });
});

// 2. All Episodes Route (Renders episodes.ejs)
app.get('/episodes', (req, res) => {
    const limit = 8; // Videos per page
    let page = parseInt(req.query.page) || 1;

    const { videos, pagination } = paginateVideos(allVideos, page, limit);

    res.render('episodes', {
        title: "All Episodes - India's Got Latent",
        videos: videos,
        pagination: pagination,
        currentPage: 'episodes'
    });
});

// 3. Single Video Detail Route (Renders video.ejs)
app.get('/video', (req, res) => {
    const videoId = req.query.id;
    if (!videoId) {
        // Render a basic error page if no ID is provided
        return res.status(400).send('<h1>400 Bad Request</h1><p>Video ID is required.</p>');
    }

    const currentVideo = allVideos.find(v => v.id === videoId);

    if (!currentVideo) {
        // Render a basic 404 page if not found
        return res.status(404).send('<h1>404 Not Found</h1><p>Video not found.</p>');
    }

    // Get 4 related videos (excluding the current one)
    const relatedVideos = allVideos.filter(v => v.id !== videoId).slice(0, 4);

    res.render('video', {
        title: currentVideo.title,
        video: currentVideo,
        relatedVideos: relatedVideos,
        currentPage: 'video'
    });
});


// --- Start Server ---
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log('--- Initial Data Load Status ---');
    console.log(`Total videos loaded: ${allVideos.length}`);
    console.log('--------------------------------');
    console.log('Access the application at: http://localhost:3000');
});
