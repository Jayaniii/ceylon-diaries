// Global variables
let allBlogs = [];
let filteredBlogs = [];

// Load blogs from JSON file
function loadBlogs() {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', 'journals.json', true);
        xhr.onload = function() {
            if (xhr.status === 200) {
                const data = JSON.parse(xhr.responseText);
                allBlogs = data.journals;
                filteredBlogs = [...allBlogs];
                resolve(allBlogs);
            } else {
                reject('Error loading blogs');
            }
        };
        xhr.onerror = function() {
            reject('Network error');
        };
        xhr.send();
    });
}

// Initialize blogs page
function initializeBlogsPage() {
    loadBlogs().then(() => {
        populateCategoryFilter();
        displayBlogs(allBlogs);
        setupBlogFilterListeners();
    }).catch(error => {
        console.error('Error loading blogs:', error);
        document.getElementById('blogsCount').textContent = 'Error loading blogs';
    });
}

// Populate category filter dropdown
function populateCategoryFilter() {
    const categories = [...new Set(allBlogs.map(b => b.category))].sort();
    const categoryFilter = document.getElementById('categoryFilter');
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

// Setup filter event listeners
function setupBlogFilterListeners() {
    document.getElementById('categoryFilter').addEventListener('change', applyBlogFilters);
    document.getElementById('blogSearchFilter').addEventListener('input', debounce(applyBlogFilters, 300));
    document.getElementById('resetBlogFilters').addEventListener('click', resetBlogFilters);
}

// Apply filters
function applyBlogFilters() {
    const categoryFilter = document.getElementById('categoryFilter').value;
    const searchFilter = document.getElementById('blogSearchFilter').value.toLowerCase().trim();
    
    filteredBlogs = allBlogs.filter(blog => {
        const matchesCategory = !categoryFilter || blog.category === categoryFilter;
        const matchesSearch = !searchFilter || 
            blog.title.toLowerCase().includes(searchFilter) ||
            blog.excerpt.toLowerCase().includes(searchFilter) ||
            blog.author.toLowerCase().includes(searchFilter);
        
        return matchesCategory && matchesSearch;
    });
    
    displayBlogs(filteredBlogs);
}

// Reset all filters
function resetBlogFilters() {
    document.getElementById('categoryFilter').value = '';
    document.getElementById('blogSearchFilter').value = '';
    filteredBlogs = [...allBlogs];
    displayBlogs(allBlogs);
}

// Display blogs in grid
function displayBlogs(blogs) {
    const grid = document.getElementById('blogsGrid');
    const blogsCount = document.getElementById('blogsCount');
    
    blogsCount.textContent = `Showing ${blogs.length} article${blogs.length !== 1 ? 's' : ''}`;
    
    if (blogs.length === 0) {
        grid.innerHTML = '<div class="no-results"><p>No blog posts found matching your criteria.</p></div>';
        return;
    }
    
    grid.innerHTML = blogs.map(blog => `
        <article class="blog-card" onclick="navigateToBlog(${blog.id})">
            <div class="blog-card-image" style="background-image: url('${blog.image}')">
                <span class="blog-category-badge">${blog.category}</span>
            </div>
            <div class="blog-card-content">
                <h3 class="blog-card-title">${blog.title}</h3>
                <p class="blog-card-excerpt">${blog.excerpt}</p>
                <div class="blog-card-meta">
                    <span class="blog-author">${blog.author}</span>
                    <span class="blog-separator">•</span>
                    <span class="blog-date">${blog.date}</span>
                </div>
                <div class="blog-read-more-link">
                    Read Article
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                </div>
            </div>
        </article>
    `).join('');
}

// Navigate to blog detail page
function navigateToBlog(id) {
    window.location.href = `journal-detail.html?id=${id}`;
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

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('blogs.html')) {
        initializeBlogsPage();
    }
});
