
document.addEventListener('DOMContentLoaded', function() {
    const cartItems = document.getElementById('cartItems');
    const cartSubtotal = document.getElementById('subtotal');
    const cartShipping = document.getElementById('shipping');
    const cartTotal = document.getElementById('total');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const emptyCart = document.querySelector('.empty-cart');

    // Load cart
    function loadCart() {
        const cart = getCart();
        const cartCount = document.getElementById('cartCount');
        
        if (cartCount) {
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
        }

        if (cartItems) {
            if (cart.length === 0) {
                cartItems.innerHTML = `
                    <div class="empty-cart">
                        <i class="fas fa-shopping-cart"></i>
                        <p>Your cart is empty</p>
                        <a href="products.html" class="btn">Continue Shopping</a>
                    </div>
                `;
                if (checkoutBtn) checkoutBtn.disabled = true;
                return;
            }

            cartItems.innerHTML = '';
            let subtotal = 0;

            cart.forEach((item, index) => {
                const itemTotal = item.price * item.quantity;
                subtotal += itemTotal;

                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <div class="cart-item-image">
                        <img src="${item.image || 'https://via.placeholder.com/100'}" alt="${item.name}">
                    </div>
                    <div class="cart-item-details">
                        <h3>${item.name}</h3>
                        <p>${item.category}</p>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                        <div class="cart-item-quantity">
                            <button class="quantity-btn" data-index="${index}" data-action="decrease">-</button>
                            <span class="quantity">${item.quantity}</span>
                            <button class="quantity-btn" data-index="${index}" data-action="increase">+</button>
                        </div>
                    </div>
                    <button class="remove-item" data-index="${index}">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                cartItems.appendChild(cartItem);
            });

            // Calculate shipping (example: free shipping over $50)
            const shipping = subtotal >= 50 ? 0 : 5.99;

            // Update totals
            if (cartSubtotal) cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
            if (cartShipping) cartShipping.textContent = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
            if (cartTotal) cartTotal.textContent = `$${(subtotal + shipping).toFixed(2)}`;
            if (checkoutBtn) checkoutBtn.disabled = false;
        }
    }

    // Handle quantity changes
    document.addEventListener('click', function(e) {
        if (e.target.closest('.quantity-btn')) {
            const button = e.target.closest('.quantity-btn');
            const index = parseInt(button.getAttribute('data-index'));
            const action = button.getAttribute('data-action');
            updateCartItem(index, action);
        } else if (e.target.closest('.remove-item')) {
            const button = e.target.closest('.remove-item');
            const index = parseInt(button.getAttribute('data-index'));
            removeFromCartByIndex(index);
        }
    });

    // Update cart item quantity
    function updateCartItem(index, action) {
        const cart = getCart();
        if (index >= 0 && index < cart.length) {
            if (action === 'increase') {
                cart[index].quantity += 1;
            } else if (action === 'decrease' && cart[index].quantity > 1) {
                cart[index].quantity -= 1;
            }
            localStorage.setItem('cart', JSON.stringify(cart));
            loadCart();
            updateCartCount();
        }
    }

    // Remove item from cart by index
    function removeFromCartByIndex(index) {
        const cart = getCart();
        if (index >= 0 && index < cart.length) {
            cart.splice(index, 1);
            localStorage.setItem('cart', JSON.stringify(cart));
            loadCart();
            updateCartCount();
            showNotification('Item removed from cart');
        }
    }

    // Proceed to checkout
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            window.location.href = 'checkout.html';
        });
    }

    // Load cart on page load
    loadCart();
});