// Global variables
let allDestinations = [];
let filteredDestinations = [];

// Load destinations from JSON file using AJAX
function loadDestinations() {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', 'destinations.json', true);
        xhr.onload = function() {
            if (xhr.status === 200) {
                const data = JSON.parse(xhr.responseText);
                allDestinations = data.destinations;
                filteredDestinations = [...allDestinations];
                resolve(allDestinations);
            } else {
                reject('Error loading destinations');
            }
        };
        xhr.onerror = function() {
            reject('Network error');
        };
        xhr.send();
    });
}

// Search functionality for navbar
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    
    if (!searchInput) return;
    
    let searchTimeout;
    
    searchInput.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        const query = this.value.trim().toLowerCase();
        
        if (query.length < 2) {
            searchResults.innerHTML = '';
            searchResults.style.display = 'none';
            return;
        }
        
        searchTimeout = setTimeout(() => {
            performSearch(query);
        }, 300);
    });
    
    // Close search results when clicking outside
    document.addEventListener('click', function(e) {
        if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
            searchResults.style.display = 'none';
        }
    });
    
    searchInput.addEventListener('focus', function() {
        if (searchResults.innerHTML) {
            searchResults.style.display = 'block';
        }
    });
}

// Perform search across name, district, and province
function performSearch(query) {
    const searchResults = document.getElementById('searchResults');
    
    const results = allDestinations.filter(dest => {
        return dest.name.toLowerCase().includes(query) ||
               dest.district.toLowerCase().includes(query) ||
               dest.province.toLowerCase().includes(query);
    });
    
    if (results.length === 0) {
        searchResults.innerHTML = '<div class="search-no-results">No destinations found</div>';
    } else {
        searchResults.innerHTML = results.slice(0, 5).map(dest => `
            <div class="search-result-item" onclick="navigateToDestination(${dest.id})">
                <div class="search-result-image" style="background-image: url('${dest.images[0]}')"></div>
                <div class="search-result-info">
                    <h4>${dest.name}</h4>
                    <p>${dest.district}, ${dest.province}</p>
                </div>
            </div>
        `).join('');
        
        if (results.length > 5) {
            searchResults.innerHTML += `
                <div class="search-view-all" onclick="viewAllSearchResults('${query}')">
                    View all ${results.length} results
                </div>
            `;
        }
    }
    
    searchResults.style.display = 'block';
}

// Navigate to destination detail page
function navigateToDestination(id) {
    window.location.href = `destination-detail.html?id=${id}`;
}

// View all search results (navigate to destinations page with search)
function viewAllSearchResults(query) {
    window.location.href = `destinations.html?search=${encodeURIComponent(query)}`;
}

// Initialize destinations Page
function initializeDestinationsPage() {
    loadDestinations().then(() => {
        initializeSearch();
        populateFilters();
        
        // Check if there's a search query in URL
        const urlParams = new URLSearchParams(window.location.search);
        const searchQuery = urlParams.get('search');
        
        if (searchQuery) {
            document.getElementById('nameFilter').value = searchQuery;
            applyFilters();
        } else {
            displayDestinations(allDestinations);
        }
        
        setupFilterListeners();
    }).catch(error => {
        console.error('Error loading destinations:', error);
        document.getElementById('resultsCount').textContent = 'Error loading destinations';
    });
}

// Populate filter dropdowns
function populateFilters() {
    const provinces = [...new Set(allDestinations.map(d => d.province))].sort();
    const districts = [...new Set(allDestinations.map(d => d.district))].sort();
    
    const provinceFilter = document.getElementById('provinceFilter');
    const districtFilter = document.getElementById('districtFilter');
    
    provinces.forEach(province => {
        const option = document.createElement('option');
        option.value = province;
        option.textContent = province;
        provinceFilter.appendChild(option);
    });
    
    districts.forEach(district => {
        const option = document.createElement('option');
        option.value = district;
        option.textContent = district;
        districtFilter.appendChild(option);
    });
}

// Setup filter event listeners
function setupFilterListeners() {
    document.getElementById('provinceFilter').addEventListener('change', applyFilters);
    document.getElementById('districtFilter').addEventListener('change', applyFilters);
    document.getElementById('nameFilter').addEventListener('input', debounce(applyFilters, 300));
    document.getElementById('resetFilters').addEventListener('click', resetFilters);
}

// Apply filters
function applyFilters() {
    const provinceFilter = document.getElementById('provinceFilter').value;
    const districtFilter = document.getElementById('districtFilter').value;
    const nameFilter = document.getElementById('nameFilter').value.toLowerCase().trim();
    
    filteredDestinations = allDestinations.filter(dest => {
        const matchesProvince = !provinceFilter || dest.province === provinceFilter;
        const matchesDistrict = !districtFilter || dest.district === districtFilter;
        const matchesName = !nameFilter || dest.name.toLowerCase().includes(nameFilter);
        
        return matchesProvince && matchesDistrict && matchesName;
    });
    
    displayDestinations(filteredDestinations);
}

// Reset all filters
function resetFilters() {
    document.getElementById('provinceFilter').value = '';
    document.getElementById('districtFilter').value = '';
    document.getElementById('nameFilter').value = '';
    filteredDestinations = [...allDestinations];
    displayDestinations(allDestinations);
}

// Display destinations in grid
function displayDestinations(destinations) {
    const grid = document.getElementById('destinationsGrid');
    const resultsCount = document.getElementById('resultsCount');
    
    resultsCount.textContent = `Showing ${destinations.length} destination${destinations.length !== 1 ? 's' : ''}`;
    
    if (destinations.length === 0) {
        grid.innerHTML = '<div class="no-results"><p>No destinations found matching your criteria.</p></div>';
        return;
    }
    
    grid.innerHTML = destinations.map(dest => `
        <div class="destination-card" onclick="navigateToDestination(${dest.id})">
            <div class="card-image" style="background-image: url('${dest.images[0]}')">
                <div class="card-overlay">
                    <div class="card-info">
                        <h3 class="card-title">${dest.name}</h3>
                        <p class="card-location">${dest.district}, ${dest.province}</p>
                    </div>
                    <div class="card-arrow">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="7" y1="17" x2="17" y2="7"></line>
                            <polyline points="7 7 17 7 17 17"></polyline>
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Load destination detail page
function loadDestinationDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const destId = parseInt(urlParams.get('id'));
    
    if (!destId) {
        window.location.href = 'destinations.html';
        return;
    }
    
    loadDestinations().then(() => {
        const destination = allDestinations.find(d => d.id === destId);
        
        if (!destination) {
            window.location.href = 'destinations.html';
            return;
        }
        
        displayDestinationDetail(destination);
        loadRelatedDestinations(destination);
    }).catch(error => {
        console.error('Error loading destination:', error);
    });
}

// Display destination details
function displayDestinationDetail(destination) {
    // Update page title
    document.getElementById('pageTitle').textContent = `${destination.name} - Ceylon Diaries`;
    document.title = `${destination.name} - Ceylon Diaries`;
    
    // Set hero background
    const hero = document.getElementById('detailHero');
    hero.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${destination.images[0]}')`;
    
    // Update content
    document.getElementById('detailName').textContent = destination.name;
    document.getElementById('detailDistrict').textContent = destination.district;
    document.getElementById('detailProvince').textContent = destination.province;
    document.getElementById('detailDescription').textContent = destination.description;
    document.getElementById('infoDistrict').textContent = destination.district;
    document.getElementById('infoProvince').textContent = destination.province;
    
    // Load image gallery
    const gallery = document.getElementById('imageGallery');
    gallery.innerHTML = destination.images.map((img, index) => `
        <div class="gallery-item" onclick="openImageModal('${img}')">
            <img src="${img}" alt="${destination.name} - Image ${index + 1}">
        </div>
    `).join('');
}

// Load related destinations (same province)
function loadRelatedDestinations(currentDestination) {
    const related = allDestinations
        .filter(d => d.province === currentDestination.province && d.id !== currentDestination.id)
        .slice(0, 3);
    
    const container = document.getElementById('relatedDestinations');
    
    if (related.length === 0) {
        container.innerHTML = '<p>No related destinations found.</p>';
        return;
    }
    
    container.innerHTML = related.map(dest => `
        <div class="destination-card" onclick="navigateToDestination(${dest.id})">
            <div class="card-image" style="background-image: url('${dest.images[0]}')">
                <div class="card-overlay">
                    <div class="card-info">
                        <h3 class="card-title">${dest.name}</h3>
                        <p class="card-location">${dest.district}, ${dest.province}</p>
                    </div>
                    <div class="card-arrow">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <line x1="7" y1="17" x2="17" y2="7"></line>
                            <polyline points="7 7 17 7 17 17"></polyline>
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Open image in modal (optional enhancement)
function openImageModal(imageUrl) {
    // Simple implementation - you can enhance this with a proper lightbox
    window.open(imageUrl, '_blank');
}

// Utility: Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Initialize based on current page
document.addEventListener('DOMContentLoaded', () => {
    // Check which page we're on and initialize accordingly
    if (window.location.pathname.includes('destinations.html')) {
        initializeDestinationsPage();
    } else {
        // Load destinations for all pages (needed for search)
        loadDestinations().then(() => {
            initializeSearch();
        });
    }
});
