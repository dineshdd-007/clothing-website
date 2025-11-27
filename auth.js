// Auth state management
const Auth = {
    isAuthenticated: false,
    user: null,

    // Initialize auth state
    init() {
        const userData = localStorage.getItem('user');
        if (userData) {
            this.user = JSON.parse(userData);
            this.isAuthenticated = true;
        }
        this.updateUI();
    },

    // Login function
    login(userData) {
        this.user = userData;
        this.isAuthenticated = true;
        localStorage.setItem('user', JSON.stringify(userData));
        this.updateUI();
    },

    // Logout function
    logout() {
        this.user = null;
        this.isAuthenticated = false;
        localStorage.removeItem('user');
        this.updateUI();
        window.location.href = 'index.html';
    },

    // Update UI based on auth state
    updateUI() {
        const loginLink = document.querySelector('a[href="signin.html"]');
        const userMenu = document.getElementById('userMenu');
        
        if (this.isAuthenticated) {
            // Hide login link
            if (loginLink) loginLink.style.display = 'none';
            
            // Create or show user menu if it doesn't exist
            if (!userMenu && loginLink) {
                const navRight = document.querySelector('.nav-right');
                if (navRight) {
                    const userMenuHTML = `
                        <div class="nav-icon" id="userMenu" style="position:relative">
                            <i class="fas fa-user-circle"></i>
                            <span>${this.user?.name || 'Account'}</span>
                            <div class="user-dropdown">
                                <a href="profile.html"><i class="fas fa-user"></i> Profile</a>
                                <a href="orders.html"><i class="fas fa-box"></i> Orders</a>
                                <a href="#" id="logoutBtn"><i class="fas fa-sign-out-alt"></i> Logout</a>
                            </div>
                        </div>
                    `;
                    loginLink.insertAdjacentHTML('afterend', userMenuHTML);
                    
                    // Add event listener for logout
                    const logoutBtn = document.getElementById('logoutBtn');
                    if (logoutBtn) {
                        logoutBtn.addEventListener('click', (e) => {
                            e.preventDefault();
                            this.logout();
                        });
                    }
                }
            }
        } else {
            // Show login link and remove user menu
            if (loginLink) loginLink.style.display = 'flex';
            if (userMenu) userMenu.remove();
        }
    }
};

// Initialize auth when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    Auth.init();
});

// Make Auth available globally
window.Auth = Auth;
