// Carousel Functionality
let currentSlide = 0;
const slides = document.querySelectorAll('.carousel-item');
const indicators = document.querySelectorAll('.indicator');
let autoSlideInterval;
let isTransitioning = false;

function showSlide(index) {
    if (isTransitioning) return;
    isTransitioning = true;

    const previousSlide = currentSlide;

    // Wrap around
    if (index >= slides.length) {
        currentSlide = 0;
    } else if (index < 0) {
        currentSlide = slides.length - 1;
    } else {
        currentSlide = index;
    }

    // Update slides with sliding animation
    slides.forEach((slide, i) => {
        slide.classList.remove('active', 'prev');
        
        if (i === currentSlide) {
            slide.classList.add('active');
        } else if (i === previousSlide) {
            slide.classList.add('prev');
        }
    });

    // Update indicators
    indicators.forEach((indicator, i) => {
        indicator.classList.remove('active');
        if (i === currentSlide) {
            indicator.classList.add('active');
        }
    });

    // Reset transition lock after animation completes
    setTimeout(() => {
        isTransitioning = false;
    }, 800);
}

function changeSlide(direction) {
    if (isTransitioning) return;
    showSlide(currentSlide + direction);
    resetAutoSlide();
}

function goToSlide(index) {
    if (isTransitioning) return;
    showSlide(index);
    resetAutoSlide();
}

// Auto slide functionality
function startAutoSlide() {
    autoSlideInterval = setInterval(() => {
        showSlide(currentSlide + 1);
    }, 6000); // Change slide every 6 seconds
}

function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
}

// Scroll to next section
function scrollToNextSection() {
    const nextSection = document.getElementById('section-2');
    if (nextSection) {
        nextSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        hamburger.classList.toggle('active');
    });
}

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        if (hamburger) {
            hamburger.classList.remove('active');
        }
    });
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Update active nav link on scroll
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 150;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });

    // Add shadow to navbar on scroll
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = '0 2px 15px rgba(0, 0, 0, 0.1)';
    }
});

// Newsletter form submission
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = this.querySelector('input[type="email"]').value;
        
        // Simulate form submission (replace with actual AJAX call if needed)
        alert(`Thank you for subscribing with: ${email}`);
        this.reset();
    });
}

// Load and populate homepage destinations carousel
function loadHomeDestinations() {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'destinations.json', true);
    xhr.onload = function() {
        if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);
            const destinations = data.destinations.slice(0, 10); // Get first 10 destinations
            populateHomeDestinations(destinations);
        }
    };
    xhr.send();
}

// Populate the destinations carousel on homepage
function populateHomeDestinations(destinations) {
    const carousel = document.querySelector('.destinations-carousel');
    if (!carousel) return;
    
    carousel.innerHTML = destinations.map(dest => `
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
    
    // Reinitialize carousel after populating
    const newDestinationCards = document.querySelectorAll('.destination-card');
    if (newDestinationCards.length > 0) {
        // Update the global variable
        window.totalDestCards = newDestinationCards.length;
        updateDestCarousel();
    }
}

// Navigate to destination detail page
function navigateToDestination(id) {
    window.location.href = `destination-detail.html?id=${id}`;
}

// Initialize carousel on page load
document.addEventListener('DOMContentLoaded', () => {
    showSlide(0);
    startAutoSlide();
    
    // Load destinations for homepage carousel
    if (document.querySelector('.destinations-carousel')) {
        loadHomeDestinations();
    }

    // Add animation to elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe cards and feature items for scroll animations
    document.querySelectorAll('.destination-card, .feature-item, .activity-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Keyboard navigation for carousel
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
        changeSlide(-1);
    } else if (e.key === 'ArrowRight') {
        changeSlide(1);
    }
});

// Pause carousel on hover
const carouselElement = document.querySelector('.carousel');
if (carouselElement) {
    carouselElement.addEventListener('mouseenter', () => {
        clearInterval(autoSlideInterval);
    });

    carouselElement.addEventListener('mouseleave', () => {
        startAutoSlide();
    });
}

// Touch/swipe support for mobile
let touchStartX = 0;
let touchEndX = 0;

if (carouselElement) {
    carouselElement.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });

    carouselElement.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
}

function handleSwipe() {
    if (touchEndX < touchStartX - 50) {
        // Swipe left
        changeSlide(1);
    }
    if (touchEndX > touchStartX + 50) {
        // Swipe right
        changeSlide(-1);
    }
}

// Destinations Carousel Functionality
let currentDestSlide = 0;
const destinationsCarousel = document.querySelector('.destinations-carousel');
let totalDestCards = 0;

function getCardsPerView() {
    return window.innerWidth <= 768 ? 1 : 2;
}

function updateDestCarousel() {
    const destinationCards = document.querySelectorAll('.destination-card');
    if (!destinationsCarousel || destinationCards.length === 0) return;
    
    const cardsPerView = getCardsPerView();
    const cardWidth = destinationCards[0].offsetWidth;
    const gap = 32; // 2rem gap
    const offset = currentDestSlide * (cardWidth + gap);
    
    destinationsCarousel.style.transform = `translateX(-${offset}px)`;
}

function changeDestSlide(direction) {
    const destinationCards = document.querySelectorAll('.destination-card');
    totalDestCards = destinationCards.length;
    
    const cardsPerView = getCardsPerView();
    const maxIndex = totalDestCards - cardsPerView;
    
    currentDestSlide += direction;
    
    // Prevent going out of bounds
    if (currentDestSlide < 0) {
        currentDestSlide = 0;
    } else if (currentDestSlide > maxIndex) {
        currentDestSlide = maxIndex;
    }
    
    updateDestCarousel();
}

// Update carousel on window resize
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        const destinationCards = document.querySelectorAll('.destination-card');
        totalDestCards = destinationCards.length;
        
        const cardsPerView = getCardsPerView();
        const maxIndex = totalDestCards - cardsPerView;
        
        // Adjust current index if needed after resize
        if (currentDestSlide > maxIndex) {
            currentDestSlide = maxIndex;
        }
        
        updateDestCarousel();
    }, 250);
});

// Touch/swipe support for destinations carousel
let destTouchStartX = 0;
let destTouchEndX = 0;

if (destinationsCarousel) {
    destinationsCarousel.addEventListener('touchstart', (e) => {
        destTouchStartX = e.changedTouches[0].screenX;
    });

    destinationsCarousel.addEventListener('touchend', (e) => {
        destTouchEndX = e.changedTouches[0].screenX;
        handleDestSwipe();
    });
}

function handleDestSwipe() {
    if (destTouchEndX < destTouchStartX - 50) {
        // Swipe left
        changeDestSlide(1);
    }
    if (destTouchEndX > destTouchStartX + 50) {
        // Swipe right
        changeDestSlide(-1);
    }
}

// Video Modal Functions
function openVideoModal() {
    const modal = document.getElementById('videoModal');
    const videoFrame = document.getElementById('videoFrame');
    
    // Sigiriya Rock Travel Guide YouTube video
    const videoUrl = 'https://www.youtube.com/embed/koE_RwZwquI';
    
    videoFrame.src = videoUrl;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
    const modal = document.getElementById('videoModal');
    const videoFrame = document.getElementById('videoFrame');
    
    videoFrame.src = '';
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modal = document.getElementById('videoModal');
        if (modal.classList.contains('active')) {
            closeVideoModal();
        }
    }
});

// Journal Carousel Functionality
let currentJournalIndex = 0;

function updateJournalCarousel() {
    const journalCarousel = document.querySelector('.journal-carousel');
    const journalCards = document.querySelectorAll('.journal-card');
    const journalIndicators = document.querySelectorAll('.journal-indicator');
    
    if (journalCarousel && journalCards.length > 0) {
        const cardWidth = journalCards[0].offsetWidth;
        const gap = 32; // 2rem gap
        const offset = currentJournalIndex * (cardWidth + gap);
        
        journalCarousel.style.transform = `translateX(-${offset}px)`;
        
        // Update indicators
        journalIndicators.forEach((indicator, i) => {
            indicator.classList.remove('active');
            if (i === currentJournalIndex) {
                indicator.classList.add('active');
            }
        });
    }
}

function changeJournalSlide(direction) {
    const journalCards = document.querySelectorAll('.journal-card');
    const totalJournalCards = journalCards.length;
    
    currentJournalIndex += direction;
    
    // Prevent going out of bounds
    if (currentJournalIndex < 0) {
        currentJournalIndex = 0;
    } else if (currentJournalIndex >= totalJournalCards) {
        currentJournalIndex = totalJournalCards - 1;
    }
    
    updateJournalCarousel();
}

function goToJournalSlide(index) {
    currentJournalIndex = index;
    updateJournalCarousel();
}

// Initialize journal carousel (will be called after journals are loaded)
function initializeJournalCarousel() {
    const journalCarousel = document.querySelector('.journal-carousel');
    if (journalCarousel) {
        updateJournalCarousel();
        
        // Touch/swipe support for journal carousel
        let journalTouchStartX = 0;
        let journalTouchEndX = 0;

        journalCarousel.addEventListener('touchstart', (e) => {
            journalTouchStartX = e.changedTouches[0].screenX;
        });

        journalCarousel.addEventListener('touchend', (e) => {
            journalTouchEndX = e.changedTouches[0].screenX;
            
            if (journalTouchEndX < journalTouchStartX - 50) {
                // Swipe left
                changeJournalSlide(1);
            }
            if (journalTouchEndX > journalTouchStartX + 50) {
                // Swipe right
                changeJournalSlide(-1);
            }
        });
    }
}



// Footer Quick Links Toggle for Mobile
function toggleFooterLinks() {
    const footerLinks = document.querySelector('.footer-links');
    if (footerLinks) {
        footerLinks.classList.toggle('active');
    }
}

function toggleFooterContact() {
    const footerContact = document.querySelector('.footer-contact');
    if (footerContact) {
        footerContact.classList.toggle('active');
    }
}

// Page Loader Functions
function hideLoader() {
    const loader = document.getElementById('pageLoader');
    if (loader) {
        loader.classList.add('hidden');
        // Remove from DOM after animation
        setTimeout(() => {
            loader.style.display = 'none';
        }, 300);
    }
}

// Hide loader when page is fully loaded
window.addEventListener('load', () => {
    hideLoader();
});

// Also hide loader when DOM is ready (for faster perceived load time)
document.addEventListener('DOMContentLoaded', () => {
    // Set a minimum loading time of 500ms for better UX
    setTimeout(() => {
        hideLoader();
    }, 500);
});
