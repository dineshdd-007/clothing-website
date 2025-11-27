// Storage Keys
const INVENTORY_KEY = 'inventoryProducts';
const SLIDES_KEY = 'heroSlides';
const COLLECTIONS_KEY = 'collections';

// Category Labels
const CATEGORY_LABELS = {
    shirt: 'Shirt',
    tshirt: 'T-Shirt',
    jean: 'Jean',
    trackpant: 'Track Pant',
    shorts: 'Shorts',
    combo: 'Combo'
};

// Default Slides
const DEFAULT_SLIDES = [
    {
        id: 'slide1',
        image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?ixlib=rb-4.0.3&auto=format&fit=crop&w=1950&q=80',
        title: 'Summer Collection 2025',
        description: 'Discover our latest summer collection with up to 40% off on selected items.',
        buttonText: 'Shop Now'
    },
    {
        id: 'slide2',
        image: 'https://images.unsplash.com/photo-1445205170230-053b83016042?ixlib=rb-4.0.3&auto=format&fit=crop&w=1950&q=80',
        title: 'New Arrivals',
        description: 'Be the first to explore our new arrivals. Limited stock available!',
        buttonText: 'Explore'
    },
    {
        id: 'slide3',
        image: 'https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1950&q=80',
        title: 'Exclusive Deals',
        description: 'Up to 50% off on selected items. Limited time offer!',
        buttonText: 'Shop Sale'
    }
];

let inventory = [];
let currentFilter = 'all';
let searchQuery = '';

// Initialize data and UI
function initAdmin() {
    // Load data
    inventory = loadInventory();
    const heroSlides = loadHeroSlides();
    
    // Initialize UI components
    initInventoryManagement();
    initHeroSliderManagement(heroSlides);
}

// Initialize inventory management
function initInventoryManagement() {
    // Load inventory
    loadInventory();
    
    // Initialize product image upload
    const productImageUpload = document.getElementById('productImageUpload');
    const productImageUploadArea = document.getElementById('productImageUploadArea');
    
    if (productImageUpload) {
        productImageUpload.addEventListener('change', handleProductImageUpload);
    }
    
    if (productImageUploadArea) {
        productImageUploadArea.addEventListener('click', () => productImageUpload.click());
        
        // Handle drag and drop
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            productImageUploadArea.addEventListener(eventName, preventDefaults, false);
        });
        
        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }
        
        ['dragenter', 'dragover'].forEach(eventName => {
            productImageUploadArea.addEventListener(eventName, highlight, false);
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            productImageUploadArea.addEventListener(eventName, unhighlight, false);
        });
        
        function highlight() {
            productImageUploadArea.classList.add('highlight');
        }
        
        function unhighlight() {
            productImageUploadArea.classList.remove('highlight');
        }
        
        productImageUploadArea.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files.length) {
                productImageUpload.files = files;
                const event = new Event('change');
                productImageUpload.dispatchEvent(event);
            }
        });
    }
    
    // Add event listeners
    document.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const productData = collectFormData();
        if (!productData) return;

        if (productData.id) {
            // Update existing product
            const index = inventory.findIndex(p => p.id === productData.id);
            if (index !== -1) {
                inventory[index] = { ...inventory[index], ...productData };
                showNotification('Product updated successfully!');
            }
        } else {
            // Add new product
            productData.id = 'prod-' + Date.now();
            inventory.push(productData);
            showNotification('Product added successfully!');
        }

        persistInventory();
        renderInventory();
        renderStats();
        resetForm();
    });
}

// Initialize hero slider management
function initHeroSliderManagement(heroSlides) {
    const slidesList = document.getElementById('slidesList');
    
    // Add slide button
    document.getElementById('addSlideBtn').addEventListener('click', addNewSlide);

    // Initial render
    renderSlidesList(heroSlides, slidesList);
}

// Load hero slides from localStorage or use defaults
function loadHeroSlides() {
    const stored = localStorage.getItem(SLIDES_KEY);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error('Error parsing hero slides:', e);
        }
    }
    // Save default slides
    localStorage.setItem(SLIDES_KEY, JSON.stringify(DEFAULT_SLIDES));
    return [...DEFAULT_SLIDES];
}

// Save hero slides to localStorage
function saveHeroSlides(slides) {
    localStorage.setItem(SLIDES_KEY, JSON.stringify(slides));
}

// Render slides list
function renderSlidesList(slides, container) {
    if (!container) return;
    
    container.innerHTML = slides.map((slide, index) => `
        <div class="slide-item" data-id="${slide.id}">
            <img src="${slide.image}" alt="${slide.title}">
            <div class="slide-item-content">
                <h4>${slide.title || 'Untitled Slide'}</h4>
                <p>${slide.description || 'No description'}</p>
            </div>
            <div class="slide-actions">
                <button class="btn primary" data-action="edit" data-id="${slide.id}">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn danger" data-action="delete" data-id="${slide.id}">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `).join('');
}

// Get image URL
async function getImageUrl(url) {
    try {
        // Simple URL validation
        if (!url) return null;
        new URL(url); // Will throw if URL is invalid
        return url;
    } catch (error) {
        console.error('Invalid URL:', error);
        return null;
    }
}

// Add new slide
async function addNewSlide() {
    const title = document.getElementById('slideTitle').value.trim();
    const description = document.getElementById('slideDescription').value.trim();
    const buttonText = document.getElementById('slideButtonText').value.trim();
    const imageUrl = document.getElementById('slideImageUrl').value.trim();

    if (!title || !imageUrl) {
        showNotification('Please fill in all required fields and provide an image URL', 'error');
        return;
    }

    const newSlide = {
        id: 'slide' + Date.now(),
        title,
        description,
        buttonText,
        image: await getImageUrl(imageUrl)
    };

    const slides = loadHeroSlides();
    slides.push(newSlide);
    saveHeroSlides(slides);
    renderSlidesList(slides, document.getElementById('slidesList'));
    showNotification('Slide added successfully!');
}

// Handle product image upload
function handleProductImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        const img = document.createElement('img');
        img.src = event.target.result;
        img.style.maxWidth = '200px';
        img.style.maxHeight = '200px';
        
        const preview = document.getElementById('productImagePreview');
        if (preview) {
            preview.innerHTML = '';
            preview.appendChild(img);
        }
        
        // Store the base64 image data in the hidden input
        document.getElementById('image').value = event.target.result;
    };
    reader.readAsDataURL(file);
}

// Initialize admin when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initAdmin();
    
    const searchInput = document.getElementById('inventorySearch');
    const exportBtn = document.getElementById('exportInventory');
    const tableBody = document.getElementById('inventoryBody');
    const submitBtn = document.querySelector('.admin-form-card .btn.btn-primary');
    const clearBtn = document.querySelector('.btn.btn-secondary');
    const filterSelect = document.getElementById('filterCategory');
    
    let searchQuery = '';
    let currentFilter = 'all';

    renderInventory();
    renderStats();

    clearBtn.addEventListener('click', (event) => {
        event.preventDefault();
        resetForm();
    });

    filterSelect.addEventListener('change', () => {
        currentFilter = filterSelect.value;
        renderInventory();
    });

    searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value.toLowerCase();
        renderInventory();
    });

    exportBtn.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(inventory, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'inventory.json';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    });

    tableBody.addEventListener('click', (event) => {
        const button = event.target.closest('button');
        if (!button) return;

        const { action, id } = button.dataset;
        if (action === 'edit') {
            populateForm(id);
        } else if (action === 'delete') {
            deleteProduct(id);
        }
    });
});

function loadInventory() {
    const stored = localStorage.getItem(INVENTORY_KEY);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (error) {
            console.error('Invalid inventory data, resetting...');
        }
    }
    const seeded = [
        {
            id: 'seed-shirt-1',
            name: 'Classic White Shirt',
            category: 'shirt',
            price: 1499,
            stock: 35,
            image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
            description: 'Premium cotton shirt with hidden stretch for all-day comfort.'
        },
        {
            id: 'seed-tshirt-1',
            name: 'Graphic Crew T-Shirt',
            category: 'tshirt',
            price: 899,
            stock: 50,
            image: 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=600&q=80',
            description: 'Soft jersey tee with breathable knit and limited-edition graphic.'
        },
        {
            id: 'seed-jean-1',
            name: 'Slim Indigo Jean',
            category: 'jean',
            price: 1999,
            stock: 28,
            image: 'https://images.unsplash.com/photo-1484519332611-516457305ff6?auto=format&fit=crop&w=600&q=80',
            description: 'Indigo-dyed denim with four-way stretch and tapered ankle.'
        },
        {
            id: 'seed-track-1',
            name: 'Aero Track Pant',
            category: 'trackpant',
            price: 1599,
            stock: 40,
            image: 'https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=600&q=80',
            description: 'Moisture-wicking track pants with zipper pockets and cuffed ankle.'
        },
        {
            id: 'seed-shorts-1',
            name: 'Everyday Shorts',
            category: 'shorts',
            price: 1199,
            stock: 60,
            image: 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=600&q=80',
            description: 'Lightweight cotton shorts with elastic waist and drawstring.'
        },
        {
            id: 'seed-combo-1',
            name: 'Weekend Combo Pack',
            category: 'combo',
            price: 2499,
            stock: 15,
            image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
            description: 'Bundle with 1 shirt + 1 tee + 1 jean curated by stylists.'
        }
    ];
    localStorage.setItem(INVENTORY_KEY, JSON.stringify(seeded));
    return seeded;
}

function persistInventory() {
    localStorage.setItem(INVENTORY_KEY, JSON.stringify(inventory));
}

function collectFormData() {
    const id = document.getElementById('productId').value || null;
    const name = document.getElementById('productName').value.trim();
    const category = document.getElementById('categorySelect').value;
    const price = parseFloat(document.getElementById('price').value);
    const stock = parseInt(document.getElementById('stock').value, 10);
    const image = document.getElementById('image').value || '';
    const description = document.getElementById('description').value.trim();

    if (!name || !category || isNaN(price) || isNaN(stock) || !description) {
        showNotification('Please fill all required fields before saving.');
        return null;
    }

    // If no new image was uploaded but we're editing, keep the existing image
    const existingProduct = id ? inventory.find(p => p.id === id) : null;
    const finalImage = image || (existingProduct ? existingProduct.image : '');

    return {
        id,
        name,
        category,
        price,
        stock,
        image: finalImage,
        description
    };
}

function renderInventory() {
    const tbody = document.getElementById('inventoryBody');
    if (!tbody) return;

    const filtered = inventory.filter(product => {
        const matchesCategory = currentFilter === 'all' || product.category === currentFilter;
        const matchesSearch = product.name.toLowerCase().includes(searchQuery) ||
            product.description.toLowerCase().includes(searchQuery);
        return matchesCategory && matchesSearch;
    });

    if (!filtered.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">No products found. Try adjusting filters.</td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(product => `
        <tr>
            <td>
                <strong>${product.name}</strong>
                <p class="table-description">${product.description}</p>
            </td>
            <td>${CATEGORY_LABELS[product.category] || product.category}</td>
            <td>₹${product.price.toFixed(2)}</td>
            <td>${product.stock}</td>
            <td>
                <div class="table-actions">
                    <button data-action="edit" data-id="${product.id}">Edit</button>
                    <button class="delete" data-action="delete" data-id="${product.id}">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function renderStats() {
    document.getElementById('totalProducts').textContent = inventory.length;
    document.getElementById('totalStock').textContent = inventory.reduce((sum, product) => sum + product.stock, 0);
    document.getElementById('comboCount').textContent = inventory.filter(item => item.category === 'combo').length;
}

function populateForm(id) {
    const product = inventory.find(item => item.id === id);
    if (!product) return;

    document.getElementById('formTitle').textContent = 'Edit product';
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('categorySelect').value = product.category;
    document.getElementById('price').value = product.price;
    document.getElementById('stock').value = product.stock;
    document.getElementById('image').value = product.image || '';
    document.getElementById('description').value = product.description;

    const submitBtn = document.querySelector('.admin-form-card .btn.btn-primary');
    if (submitBtn) {
        submitBtn.textContent = 'Update product';
    }
}

function resetForm(btn) {
    document.getElementById('productForm').reset();
    document.getElementById('productId').value = '';
    document.getElementById('formTitle').textContent = 'Add new product';
    const submitBtn = btn || document.querySelector('.admin-form-card .btn.btn-primary');
    if (submitBtn) {
        submitBtn.textContent = 'Save product';
    }
}

function deleteProduct(id) {
    const product = inventory.find(item => item.id === id);
    if (!product) return;

    if (confirm(`Delete ${product.name}? This cannot be undone.`)) {
        inventory = inventory.filter(item => item.id !== id);
        persistInventory();
        renderInventory();
        renderStats();
        showNotification('Product removed from inventory');
        if (document.getElementById('productId').value === id) {
            resetForm();
        }
    }
}

