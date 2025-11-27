
const CATEGORY_NAMES = {
    shirt: 'Shirt',
    tshirt: 'T-Shirt',
    jean: 'Jean',
    trackpant: 'Track Pant',
    shorts: 'Shorts',
    combo: 'Combo'
};

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    const searchQuery = urlParams.get('search');
    const productsGrid = document.getElementById('productsGrid');
    const categoryTitle = document.getElementById('categoryTitle');
    const categoryEyebrow = document.getElementById('categoryEyebrow');
    const sortSelect = document.getElementById('sortBy');

    const catalog = loadCatalog();

    updateHeadings();

    function loadProducts() {
        let filtered = [...catalog];

        if (category) {
            filtered = filtered.filter(item => item.category === category);
        }

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(product => 
                product.name.toLowerCase().includes(query) ||
                product.description.toLowerCase().includes(query)
            );
        }

        sortProducts(filtered, sortSelect.value);
        renderProducts(filtered);
        updateEyebrow(filtered.length);
    }

    function sortProducts(list, sortBy) {
        switch (sortBy) {
            case 'price-low':
                list.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                list.sort((a, b) => b.price - a.price);
                break;
            default:
                list.sort((a, b) => a.name.localeCompare(b.name));
        }
    }

    function renderProducts(list) {
        productsGrid.innerHTML = '';

        if (!list.length) {
            productsGrid.innerHTML = `<div class="no-results">No products found in this selection.</div>`;
            return;
        }

        list.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <div class="product-image">
                    <img src="${product.image || 'https://via.placeholder.com/400x500'}" alt="${product.name}">
                    <div class="product-actions">
                        <button class="btn-quick-view" data-id="${product.id}">Quick View</button>
                        <button class="btn-add-to-cart" data-id="${product.id}">Add to Cart</button>
                    </div>
                </div>
                <div class="product-info">
                    <p class="product-category">${CATEGORY_NAMES[product.category] || product.category}</p>
                    <h3>${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="product-price">₹${product.price.toFixed(2)}</div>
                </div>
            `;
            productsGrid.appendChild(card);
        });

        document.querySelectorAll('.btn-add-to-cart').forEach(button => {
            button.addEventListener('click', () => {
                const productId = button.getAttribute('data-id');
                const product = catalog.find(item => item.id === productId);
                if (product) {
                    addToCart(product, product.category);
                    showNotification('Added to cart');
                }
            });
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', loadProducts);
    }

    loadProducts();

    function updateHeadings() {
        if (category) {
            categoryTitle.textContent = `${CATEGORY_NAMES[category] || capitalize(category)} Collection`;
        } else if (searchQuery) {
            categoryTitle.textContent = `Search results for “${searchQuery}”`;
        } else {
            categoryTitle.textContent = 'All Collections';
        }
    }

    function updateEyebrow(count) {
        if (!categoryEyebrow) return;
        const noun = count === 1 ? 'product' : 'products';
        categoryEyebrow.textContent = `${count} ${noun}`;
    }
});

function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function loadCatalog() {
    const stored = localStorage.getItem('inventoryProducts');
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (error) {
            console.error('Invalid catalog data, resetting to defaults.');
        }
    }
    const defaults = [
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
    localStorage.setItem('inventoryProducts', JSON.stringify(defaults));
    return defaults;
}