document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const ordersTableBody = document.querySelector('#ordersTable tbody');
    const orderSearchInput = document.getElementById('orderSearch');
    const statusFilter = document.getElementById('statusFilter');
    const dateFilter = document.getElementById('dateFilter');
    const orderDetailsModal = document.getElementById('orderDetailsModal');
    const closeModal = document.querySelector('.close-modal');
    const orderStatusSelect = document.getElementById('orderStatus');
    const updateStatusBtn = document.getElementById('updateStatusBtn');
    const printOrderBtn = document.getElementById('printOrderBtn');
    const saveNoteBtn = document.getElementById('saveNoteBtn');
    const orderNote = document.getElementById('orderNote');
    
    let currentOrderId = null;

    // Load orders when page loads
    loadOrders();

    // Event Listeners
    document.addEventListener('click', function(e) {
        // Handle view order button clicks
        if (e.target.closest('.btn-view, .view-order-btn')) {
            e.preventDefault();
            const orderId = e.target.closest('[data-order-id]')?.dataset.orderId || 
                           e.target.closest('.btn-view, .view-order-btn')?.dataset.orderId;
            if (orderId) viewOrder(orderId);
        }
        
        // Handle close modal button
        if (e.target.closest('.close-modal, #closeModalBtn')) {
            if (orderDetailsModal) orderDetailsModal.style.display = 'none';
        }
        
        // Handle update status button
        if (e.target.closest('#updateStatusBtn')) {
            updateOrderStatus();
        }
        
        // Handle print button
        if (e.target.closest('#printOrderBtn')) {
            printOrder();
        }
        
        // Handle save note button
        if (e.target.closest('#saveNoteBtn')) {
            saveOrderNote();
        }
    });
    
    // Input event listeners
    if (orderSearchInput) {
        orderSearchInput.addEventListener('input', debounce(loadOrders, 300));
    }
    
    if (statusFilter) {
        statusFilter.addEventListener('change', loadOrders);
    }
    
    if (dateFilter) {
        dateFilter.addEventListener('change', loadOrders);
    }

    // Close modal when clicking outside or pressing Escape key
    document.addEventListener('click', (e) => {
        if (e.target === orderDetailsModal) {
            orderDetailsModal.style.display = 'none';
            document.body.style.overflow = 'auto'; // Re-enable scrolling
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && orderDetailsModal && orderDetailsModal.style.display === 'block') {
            orderDetailsModal.style.display = 'none';
            document.body.style.overflow = 'auto'; // Re-enable scrolling
        }
    });

    // Load orders from localStorage
    function loadOrders() {
        const searchTerm = orderSearchInput ? orderSearchInput.value.toLowerCase() : '';
        const statusFilterValue = statusFilter ? statusFilter.value : 'all';
        const dateFilterValue = dateFilter ? dateFilter.value : 'all';
        
        const orders = JSON.parse(localStorage.getItem('orderHistory') || '[]');
        
        // Filter orders
        let filteredOrders = orders.filter(order => {
            const matchesSearch = !searchTerm || 
                order.orderId.toLowerCase().includes(searchTerm) ||
                (order.shippingInfo && 
                 (order.shippingInfo.firstName.toLowerCase().includes(searchTerm) ||
                  order.shippingInfo.lastName.toLowerCase().includes(searchTerm) ||
                  order.shippingInfo.email.toLowerCase().includes(searchTerm)));
                  
            const matchesStatus = statusFilterValue === 'all' || order.status === statusFilterValue;
            
            let matchesDate = true;
            if (dateFilterValue !== 'all' && order.date) {
                const orderDate = new Date(order.date);
                const today = new Date();
                const last7Days = new Date();
                last7Days.setDate(today.getDate() - 7);
                const last30Days = new Date();
                last30Days.setDate(today.getDate() - 30);
                
                switch(dateFilterValue) {
                    case 'today':
                        matchesDate = orderDate.toDateString() === today.toDateString();
                        break;
                    case 'week':
                        matchesDate = orderDate >= last7Days;
                        break;
                    case 'month':
                        matchesDate = orderDate >= last30Days;
                        break;
                }
            }
            
            return matchesSearch && matchesStatus && matchesDate;
        });
        
        // Sort by date (newest first)
        filteredOrders.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        renderOrders(filteredOrders);
    }

    // Render orders in the table
    function renderOrders(orders) {
        if (!ordersTableBody) return;
        
        if (orders.length === 0) {
            ordersTableBody.innerHTML = '<tr><td colspan="6" class="text-center">No orders found</td></tr>';
            return;
        }
        
        ordersTableBody.innerHTML = orders.map(order => `
            <tr data-order-id="${order.orderId}">
                <td>${order.orderId}</td>
                <td>${order.date ? new Date(order.date).toLocaleDateString() : 'N/A'}</td>
                <td>${order.shippingInfo ? `${order.shippingInfo.firstName} ${order.shippingInfo.lastName}` : 'N/A'}</td>
                <td>${order.items ? order.items.length : 0} items</td>
                <td>₹${order.items ? order.items.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2) : '0.00'}</td>
                <td><span class="status-badge ${getStatusClass(order.status)}">${formatStatus(order.status)}</span></td>
                <td>
                    <button class="btn btn-sm btn-view" onclick="viewOrder('${order.orderId}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // View order details
    window.viewOrder = function(orderId) {
        // Show the modal
        if (orderDetailsModal) {
            orderDetailsModal.style.display = 'block';
            document.body.style.overflow = 'hidden'; // Prevent scrolling when modal is open
        }
        // Try to get orders from both orderHistory and currentOrder
        let orders = JSON.parse(localStorage.getItem('orderHistory') || '[]');
        let order = orders.find(o => o.orderId === orderId);
        
        // If order not found in orderHistory, check currentOrder
        if (!order) {
            const currentOrder = JSON.parse(localStorage.getItem('currentOrder') || '{}');
            if (currentOrder && currentOrder.orderId === orderId) {
                order = currentOrder;
                // Add to orders array for consistent handling
                orders.push(order);
            } else {
                alert('Order not found');
                return;
            }
        }
        
        currentOrderId = orderId;
        
        // Update modal with order details
        document.getElementById('modalOrderId').textContent = order.orderId || 'N/A';
        document.getElementById('orderDate').textContent = order.date ? new Date(order.date).toLocaleString() : 'N/A';
        
        // Customer information
        if (order.shippingInfo) {
            // Customer name
            const fullName = `${order.shippingInfo.firstName || ''} ${order.shippingInfo.lastName || ''}`.trim();
            document.getElementById('customerName').textContent = fullName || 'N/A';
            
            // Customer email
            document.getElementById('customerEmail').textContent = order.shippingInfo.email || 'N/A';
            
            // Customer phone - check multiple possible phone number fields for compatibility
            const phoneNumber = order.shippingInfo.phone || order.shippingInfo.phoneNumber || 
                              order.shippingInfo.contactNumber || 'Not provided';
            document.getElementById('customerPhone').textContent = phoneNumber;
            
            // Shipping address - build address from available parts
            const addressParts = [
                order.shippingInfo.address,
                order.shippingInfo.addressLine1,
                order.shippingInfo.addressLine2,
                order.shippingInfo.street,
                order.shippingInfo.city,
                order.shippingInfo.state,
                order.shippingInfo.postalCode || order.shippingInfo.zipCode || order.shippingInfo.pinCode,
                order.shippingInfo.country
            ].filter(Boolean); // Remove any empty/undefined parts
            
            const formattedAddress = addressParts.join(', ');
            const shippingAddressElement = document.getElementById('shippingAddress');
            const customerAddressElement = document.getElementById('customerAddress');
            
            if (shippingAddressElement) {
                shippingAddressElement.textContent = formattedAddress || 'No shipping address provided';
            }
            if (customerAddressElement) {
                customerAddressElement.textContent = formattedAddress || 'No address provided';
            }
        } else {
            // Handle case where shippingInfo is missing
            document.getElementById('customerName').textContent = 'Not available';
            document.getElementById('customerEmail').textContent = 'Not available';
            document.getElementById('customerPhone').textContent = 'Not provided';
            document.getElementById('shippingAddress').textContent = 'No shipping information available';
            document.getElementById('customerAddress').textContent = 'No address information available';
        }
        
        // Order items
        const orderItemsContainer = document.getElementById('orderItems');
        if (orderItemsContainer) {
            orderItemsContainer.innerHTML = order.items ? order.items.map(item => `
                <div class="order-item">
                    <div class="item-image">
                        <img src="${item.image || 'images/placeholder.jpg'}" alt="${item.name}">
                    </div>
                    <div class="item-details">
                        <h4>${item.name}</h4>
                        <p>${item.category || 'N/A'}</p>
                        <p>Quantity: ${item.quantity || 1}</p>
                    </div>
                    <div class="item-price">
                        ₹${(item.price * (item.quantity || 1)).toFixed(2)}
                    </div>
                </div>
            `).join('') : '<p>No items found</p>';
        }
        
        // Order summary
        const subtotal = order.items ? order.items.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0) : 0;
        const tax = subtotal * 0.1; // 10% tax for example
        const total = subtotal + tax;
        
        document.getElementById('subtotalAmount').textContent = `₹${subtotal.toFixed(2)}`;
        document.getElementById('taxAmount').textContent = `₹${tax.toFixed(2)}`;
        document.getElementById('totalAmount').textContent = `₹${total.toFixed(2)}`;
        
        // Order status
        if (orderStatusSelect) {
            orderStatusSelect.value = order.status || 'pending';
            updateStatusBadge(order.status || 'pending');
        }
        
        // Order note
        if (orderNote) {
            orderNote.value = order.note || '';
        }
        
        // Show the modal
        if (orderDetailsModal) {
            orderDetailsModal.style.display = 'block';
        }
    };

    // Update order status
    function updateOrderStatus() {
        if (!currentOrderId || !orderStatusSelect) return;
        
        const newStatus = orderStatusSelect.value;
        const orders = JSON.parse(localStorage.getItem('orderHistory') || '[]');
        const orderIndex = orders.findIndex(o => o.orderId === currentOrderId);
        
        if (orderIndex !== -1) {
            orders[orderIndex].status = newStatus;
            orders[orderIndex].updatedAt = new Date().toISOString();
            localStorage.setItem('orderHistory', JSON.stringify(orders));
            
            updateStatusBadge(newStatus);
            loadOrders(); // Refresh the orders list
            
            // Show success message
            showNotification('Order status updated successfully!');
        }
    }
    
    // Save order note
    function saveOrderNote() {
        if (!currentOrderId || !orderNote) return;
        
        const orders = JSON.parse(localStorage.getItem('orderHistory') || '[]');
        const orderIndex = orders.findIndex(o => o.orderId === currentOrderId);
        
        if (orderIndex !== -1) {
            orders[orderIndex].note = orderNote.value;
            localStorage.setItem('orderHistory', JSON.stringify(orders));
            
            // Show success message
            showNotification('Order note saved successfully!');
        }
    }
    
    // Print order
    function printOrder() {
        window.print();
    }
    
    // Helper function to get status class
    function getStatusClass(status) {
        const statusClasses = {
            'pending': 'status-pending',
            'processing': 'status-processing',
            'shipped': 'status-shipped',
            'delivered': 'status-delivered',
            'cancelled': 'status-cancelled',
            'refunded': 'status-refunded',
            'paid': 'status-paid'
        };
        return statusClasses[status] || 'status-pending';
    }
    
    // Helper function to format status
    function formatStatus(status) {
        return status.split('_').map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
    }
    
    // Helper function to update status badge
    function updateStatusBadge(status) {
        const statusBadge = document.getElementById('orderStatusBadge');
        if (statusBadge) {
            statusBadge.textContent = formatStatus(status);
            statusBadge.className = 'status-badge ' + getStatusClass(status);
        }
    }
    
    // Helper function for debounce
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
    
    // Helper function to show notifications
    function showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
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
