// Authentication Manager
class AuthManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Login form submission
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'loginForm') {
                e.preventDefault();
                this.handleLogin(e.target);
            }
        });

        // Register form submission
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'registerForm') {
                e.preventDefault();
                this.handleRegister(e.target);
            }
        });
    }

    async handleLogin(form) {
        const formData = new FormData(form);
        const email = formData.get('email') || document.getElementById('loginEmail').value;
        const password = formData.get('password') || document.getElementById('loginPassword').value;

        if (!email || !password) {
            window.app.showToast('Please fill in all fields', 'warning');
            return;
        }

        // Simple validation for demo
        if (password.length < 6) {
            window.app.showToast('Password must be at least 6 characters', 'error');
            return;
        }

        // Simulate login (in real app, this would call an API)
        const userData = {
            id: window.app.generateId(),
            name: email.split('@')[0],
            email: email,
            loginDate: new Date().toISOString()
        };

        window.app.login(userData);
    }

    async handleRegister(form) {
        const formData = new FormData(form);
        const name = formData.get('name') || document.getElementById('registerName').value;
        const email = formData.get('email') || document.getElementById('registerEmail').value;
        const password = formData.get('password') || document.getElementById('registerPassword').value;
        const confirmPassword = formData.get('confirmPassword') || document.getElementById('registerConfirmPassword').value;

        if (!name || !email || !password || !confirmPassword) {
            window.app.showToast('Please fill in all fields', 'warning');
            return;
        }

        if (password !== confirmPassword) {
            window.app.showToast('Passwords do not match', 'error');
            return;
        }

        if (password.length < 6) {
            window.app.showToast('Password must be at least 6 characters', 'error');
            return;
        }

        // Simulate registration (in real app, this would call an API)
        const userData = {
            id: window.app.generateId(),
            name: name,
            email: email,
            registrationDate: new Date().toISOString()
        };

        window.app.login(userData);
        window.app.showToast('Account created successfully!', 'success');
    }

    isAuthenticated() {
        return !!window.app.user;
    }

    getCurrentUser() {
        return window.app.user;
    }
}

// Initialize auth manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
});