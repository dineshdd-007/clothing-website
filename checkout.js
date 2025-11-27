document.addEventListener('DOMContentLoaded', function() {
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    const backToShippingBtn = document.getElementById('backToShipping');
    const confirmPaymentBtn = document.getElementById('confirmPayment');
    const shippingForm = document.getElementById('shippingForm');
    const paymentForm = document.getElementById('paymentForm');
    const upiId = 'chelliahaacr2801-3@oksbi';
    
    // Initialize the UPI ID display
    const upiIdElement = document.querySelector('.upi-id strong');
    if (upiIdElement) {
        upiIdElement.textContent = upiId;
    }

    // Handle place order button click
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Validate form
            if (!shippingForm.checkValidity()) {
                shippingForm.reportValidity();
                return;
            }
            
            // Generate a unique transaction ID
            const transactionId = 'TXN' + Date.now().toString().slice(-8);
            
            // Store order details in localStorage
            const orderDetails = {
                orderId: 'ORD' + Date.now().toString().slice(-6),
                transactionId: transactionId,
                shippingInfo: {
                    firstName: document.getElementById('firstName').value,
                    lastName: document.getElementById('lastName').value,
                    email: document.getElementById('email').value,
                    phone: document.getElementById('phone').value,
                    address: document.getElementById('address').value,
                    country: document.getElementById('country').value,
                    city: document.getElementById('city').value,
                    state: document.getElementById('state').value,
                    postalCode: document.getElementById('postalCode').value
                },
                items: getCart(),
                status: 'pending_payment',
                date: new Date().toISOString()
            };
            
            // Save order to localStorage
            localStorage.setItem('currentOrder', JSON.stringify(orderDetails));
            
            // Show payment form
            document.querySelector(`.step[data-step="1"]`).classList.remove('active');
            document.querySelector(`.step[data-step="2"]`).classList.add('active');
            shippingForm.style.display = 'none';
            paymentForm.style.display = 'block';
            
            // Update payment instructions with transaction ID
            const paymentNote = document.querySelector('.payment-note');
            if (paymentNote) {
                paymentNote.innerHTML = `
                    <p><i class="fas fa-info-circle"></i> Please complete the payment using the UPI ID above.</p>
                    <p><i class="fas fa-receipt"></i> Transaction ID: <strong>${transactionId}</strong></p>
                    <p><i class="fas fa-check-circle"></i> Your order will be processed after payment confirmation.</p>
                `;
            }
        });
    }
    
    // Handle back to shipping button
    if (backToShippingBtn) {
        backToShippingBtn.addEventListener('click', function() {
            document.querySelector(`.step[data-step="2"]`).classList.remove('active');
            document.querySelector(`.step[data-step="1"]`).classList.add('active');
            shippingForm.style.display = 'block';
            paymentForm.style.display = 'none';
        });
    }
    
    // Handle confirm payment button
    if (confirmPaymentBtn) {
        confirmPaymentBtn.addEventListener('click', function() {
            // Prompt for transaction ID
            const manualTransactionId = prompt('Please enter the transaction ID from your UPI payment confirmation:');
            
            // Validate the transaction ID
            if (!manualTransactionId) {
                showNotification('Transaction ID is required to confirm your payment.');
                return;
            }
            
            // Get current order
            const order = JSON.parse(localStorage.getItem('currentOrder') || '{}');
            if (!order.orderId) {
                showNotification('Error: Order not found. Please try again.');
                return;
            }
            
            // Update order with manual transaction ID
            order.manualTransactionId = manualTransactionId;
            order.status = 'paid';
            order.paymentDate = new Date().toISOString();
            
            // Save to order history
            const orderHistory = JSON.parse(localStorage.getItem('orderHistory') || '[]');
            orderHistory.push(order);
            localStorage.setItem('orderHistory', JSON.stringify(orderHistory));
            
            // Clear current order and cart
            localStorage.removeItem('currentOrder');
            localStorage.removeItem('cart');
            
            // Show success message
            const successMessage = document.createElement('div');
            successMessage.className = 'success-message';
            successMessage.innerHTML = `
                <div class="success-icon">✓</div>
                <h2>Order Placed Successfully!</h2>
                <p>Your order #${order.orderId} has been confirmed.</p>
                <p>Transaction ID: <strong>${manualTransactionId}</strong></p>
                <a href="index.html" class="btn">Back to Home</a>
            `;
            
            // Hide payment form and show success message
            paymentForm.style.display = 'none';
            document.querySelector('.checkout-container').appendChild(successMessage);
        });
    }
    
    // Copy UPI ID to clipboard
    window.copyUpiId = function() {
        navigator.clipboard.writeText(upiId).then(() => {
            showNotification('UPI ID copied to clipboard!');
        }).catch(err => {
            console.error('Failed to copy UPI ID: ', err);
            showNotification('Failed to copy UPI ID. Please copy it manually.');
        });
    };
    
    // Helper function to get cart items
    function getCart() {
        return JSON.parse(localStorage.getItem('cart')) || [];
    }
    
    // Show notification
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }, 3000);
        }, 100);
    }
});
