
// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

// Hero Slider Functionality
function initHeroSlider() {
    const slides = document.querySelectorAll('.slide');
    const dotsContainer = document.querySelector('.slider-dots');
    const prevBtn = document.querySelector('.slider-arrow.prev');
    const nextBtn = document.querySelector('.slider-arrow.next');
    let currentSlide = 0;
    let slideInterval;

    // Create dots
    slides.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
    });

    const dots = document.querySelectorAll('.dot');

    function goToSlide(slideIndex) {
        // Reset all slides and dots
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        // Set new active slide and dot
        currentSlide = (slideIndex + slides.length) % slides.length;
        slides[currentSlide].classList.add('active');
        dots[currentSlide].classList.add('active');
        
        // Reset the autoplay timer
        resetInterval();
    }

    function nextSlide() {
        goToSlide(currentSlide + 1);
    }

    function prevSlide() {
        goToSlide(currentSlide - 1);
    }

    function resetInterval() {
        clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, 5000); // Change slide every 5 seconds
    }

    // Event Listeners
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') prevSlide();
        if (e.key === 'ArrowRight') nextSlide();
    });

    // Start autoplay
    resetInterval();
}

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    // Initialize hero slider if on home page
    if (document.querySelector('.hero-slider')) {
        initHeroSlider();
    }
    updateCartCount();
    
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = searchInput.value.trim();
                if (query) {
                    window.location.href = `products.html?search=${encodeURIComponent(query)}`;
                }
            }
        });
    }

    // Auth tab toggle
    const tabButtons = document.querySelectorAll('.tab-btn');
    const signinFormEl = document.getElementById('signinForm');
    const signupFormEl = document.getElementById('signupForm');
    if (tabButtons.length && signinFormEl && signupFormEl) {
        tabButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.tab;
                tabButtons.forEach(b => b.classList.toggle('active', b === btn));
                signinFormEl.style.display = target === 'signin' ? 'block' : 'none';
                signupFormEl.style.display = target === 'signup' ? 'block' : 'none';
            });
        });
    }

    // Handle login
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            // Admin credentials
            const ADMIN_EMAIL = 'admin@fashionstore.com';
            const ADMIN_PASSWORD = 'admin123';
            
            if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
                // Redirect to admin page
                showNotification('Admin login successful. Redirecting...');
                setTimeout(() => {
                    window.location.href = 'admin.html';
                }, 1500);
            } else {
                // Regular user login
                showNotification('Signed in successfully. Welcome back!');
                // Redirect to home or dashboard after successful login
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            }
        });
    }

    // Handle register
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showNotification('Account created. Check your email to verify!');
        });
    }
});

// Helper function to add to cart
function addToCart(product, category) {
    const existingItem = cart.find(item => item.id === product.id && item.category === category);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            category,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// Get cart items
function getCart() {
    return [...cart];
}

// Remove from cart
function removeFromCart(productId, category) {
    cart = cart.filter(item => !(item.id === productId && item.category === category));
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// Toast notifications
function showNotification(message) {
    let container = document.querySelector('.notification-stack');
    if (!container) {
        container = document.createElement('div');
        container.className = 'notification-stack';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'notification';
    toast.textContent = message;
    container.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}