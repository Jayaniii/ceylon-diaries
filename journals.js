// Global variables for journals
let allJournals = [];

// Load journals from JSON file
function loadJournals() {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', 'journals.json', true);
        xhr.onload = function() {
            if (xhr.status === 200) {
                const data = JSON.parse(xhr.responseText);
                allJournals = data.journals;
                resolve(allJournals);
            } else {
                reject('Error loading journals');
            }
        };
        xhr.onerror = function() {
            reject('Network error');
        };
        xhr.send();
    });
}

// Navigate to journal detail page
function navigateToJournal(id) {
    window.location.href = `journal-detail.html?id=${id}`;
}

// Load and populate homepage journal carousel
function loadHomeJournals() {
    loadJournals().then(() => {
        populateHomeJournals(allJournals);
    }).catch(error => {
        console.error('Error loading journals:', error);
    });
}

// Populate the journal carousel on homepage
function populateHomeJournals(journals) {
    const carousel = document.querySelector('.journal-carousel');
    if (!carousel) return;
    
    carousel.innerHTML = journals.map(journal => `
        <div class="journal-card" onclick="navigateToJournal(${journal.id})">
            <div class="journal-card-image" style="background-image: url('${journal.image}')">
            </div>
            <div class="journal-card-content">
                <h3>${journal.title}</h3>
                <p>${journal.excerpt}</p>
                <button class="journal-read-more">Read More</button>
            </div>
        </div>
    `).join('');
    
    // Initialize the journal carousel after journals are loaded
    if (typeof initializeJournalCarousel === 'function') {
        initializeJournalCarousel();
    }
}

// Load journal detail page
function loadJournalDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const journalId = parseInt(urlParams.get('id'));
    
    if (!journalId) {
        window.location.href = 'index.html';
        return;
    }
    
    loadJournals().then(() => {
        const journal = allJournals.find(j => j.id === journalId);
        
        if (!journal) {
            window.location.href = 'index.html';
            return;
        }
        
        displayJournalDetail(journal);
        loadRelatedJournals(journal);
    }).catch(error => {
        console.error('Error loading journal:', error);
    });
}

// Display journal details
function displayJournalDetail(journal) {
    // Update page title
    document.getElementById('pageTitle').textContent = `${journal.title} - Ceylon Diaries`;
    document.title = `${journal.title} - Ceylon Diaries`;
    
    // Set hero background
    const hero = document.getElementById('journalHero');
    hero.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${journal.image}')`;
    
    // Update content
    document.getElementById('journalCategory').textContent = journal.category;
    document.getElementById('journalTitle').textContent = journal.title;
    document.getElementById('journalAuthor').textContent = `By ${journal.author}`;
    document.getElementById('journalDate').textContent = journal.date;
    document.getElementById('journalExcerpt').textContent = journal.excerpt;
    
    // Format content with paragraphs
    const contentDiv = document.getElementById('journalContent');
    const paragraphs = journal.content.split('\n\n');
    contentDiv.innerHTML = paragraphs.map(p => `<p>${p}</p>`).join('');
    
    // Load image gallery
    const gallery = document.getElementById('imageGallery');
    gallery.innerHTML = journal.images.map((img, index) => `
        <div class="gallery-item" onclick="openImageModal('${img}')">
            <img src="${img}" alt="${journal.title} - Image ${index + 1}">
        </div>
    `).join('');
}

// Load related journals (different category or random)
function loadRelatedJournals(currentJournal) {
    const related = allJournals
        .filter(j => j.id !== currentJournal.id)
        .slice(0, 3);
    
    const container = document.getElementById('relatedJournals');
    
    if (related.length === 0) {
        container.innerHTML = '<p>No related articles found.</p>';
        return;
    }
    
    container.innerHTML = related.map(journal => `
        <div class="journal-card" onclick="navigateToJournal(${journal.id})">
            <div class="journal-card-image" style="background-image: url('${journal.image}')">
            </div>
            <div class="journal-card-content">
                <h3>${journal.title}</h3>
                <p>${journal.excerpt}</p>
                <button class="journal-read-more">Read More</button>
            </div>
        </div>
    `).join('');
    
    // Initialize carousel for related journals
    initRelatedJournalCarousel(related.length);
}

// Initialize related journal carousel
let currentRelatedJournalIndex = 0;
let totalRelatedJournals = 0;

function initRelatedJournalCarousel(count) {
    totalRelatedJournals = count;
    currentRelatedJournalIndex = 0;
    
    // Create indicators
    const indicatorsContainer = document.getElementById('relatedJournalIndicators');
    if (indicatorsContainer) {
        indicatorsContainer.innerHTML = Array.from({ length: count }, (_, i) => 
            `<span class="journal-indicator ${i === 0 ? 'active' : ''}" onclick="goToRelatedJournal(${i})"></span>`
        ).join('');
    }
    
    updateRelatedJournalCarousel();
}

function changeRelatedJournalSlide(direction) {
    currentRelatedJournalIndex += direction;
    
    if (currentRelatedJournalIndex < 0) {
        currentRelatedJournalIndex = totalRelatedJournals - 1;
    } else if (currentRelatedJournalIndex >= totalRelatedJournals) {
        currentRelatedJournalIndex = 0;
    }
    
    updateRelatedJournalCarousel();
}

function goToRelatedJournal(index) {
    currentRelatedJournalIndex = index;
    updateRelatedJournalCarousel();
}

function updateRelatedJournalCarousel() {
    const carousel = document.getElementById('relatedJournals');
    if (carousel) {
        carousel.style.transform = `translateX(-${currentRelatedJournalIndex * 100}%)`;
    }
    
    // Update indicators
    const indicators = document.querySelectorAll('#relatedJournalIndicators .journal-indicator');
    indicators.forEach((indicator, index) => {
        indicator.classList.toggle('active', index === currentRelatedJournalIndex);
    });
}

// Initialize based on current page
document.addEventListener('DOMContentLoaded', () => {
    // Check which page we're on and initialize accordingly
    if (window.location.pathname.includes('journal-detail.html')) {
        loadJournalDetail();
    } else if (document.querySelector('.journal-carousel')) {
        // Load journals for homepage
        loadHomeJournals();
    }
});
