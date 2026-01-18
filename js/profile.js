// Profile Manager
class ProfileManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Profile form submission
        const profileForm = document.getElementById('profileForm');
        profileForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateProfile(e.target);
        });
    }

    loadProfile() {
        if (!window.authManager?.isAuthenticated()) {
            return;
        }

        const user = window.app.user;
        
        // Load profile form data
        document.getElementById('profileName').value = user.name || '';
        document.getElementById('profileEmail').value = user.email || '';
        document.getElementById('profilePhone').value = user.phone || '';
        document.getElementById('profileBio').value = user.bio || '';
        document.getElementById('profileLocation').value = user.location || '';

        // Load user stats
        this.loadUserStats();
    }

    async updateProfile(form) {
        const formData = new FormData(form);
        const profileData = {
            name: formData.get('profileName') || document.getElementById('profileName').value,
            email: formData.get('profileEmail') || document.getElementById('profileEmail').value,
            phone: formData.get('profilePhone') || document.getElementById('profilePhone').value,
            bio: formData.get('profileBio') || document.getElementById('profileBio').value,
            location: formData.get('profileLocation') || document.getElementById('profileLocation').value
        };

        // Validate email
        if (!this.isValidEmail(profileData.email)) {
            window.app.showToast('Please enter a valid email address', 'error');
            return;
        }

        try {
            // Simulate API call
            await this.simulateApiCall();

            // Update user data
            const users = this.getStoredUsers();
            const userIndex = users.findIndex(u => u.id === window.app.user.id);

            if (userIndex !== -1) {
                users[userIndex] = { 
                    ...users[userIndex], 
                    ...profileData, 
                    updatedAt: new Date().toISOString() 
                };
                localStorage.setItem('bookingTicketUsers', JSON.stringify(users));

                // Update current session
                const { password: _, ...userWithoutPassword } = users[userIndex];
                window.app.user = userWithoutPassword;
                localStorage.setItem('bookingTicketUser', JSON.stringify(userWithoutPassword));

                // Update navigation
                window.app.updateNavigation();

                window.app.showToast('Profile updated successfully!', 'success');
            } else {
                throw new Error('User not found');
            }
        } catch (error) {
            console.error('Profile update error:', error);
            window.app.showToast('Failed to update profile', 'error');
        }
    }

    loadUserStats() {
        const user = window.app.user;
        if (!user) return;

        // Get user bookings
        const bookings = window.bookingManager?.getUserBookings(user.id) || [];
        
        // Calculate stats
        const eventsAttended = bookings.filter(b => b.status === 'completed').length;
        const totalSpent = bookings.reduce((sum, booking) => sum + (booking.totalAmount || 0), 0);
        
        // Find favorite category
        const categoryCount = {};
        bookings.forEach(booking => {
            const event = window.eventsManager?.getEventById(booking.eventId);
            if (event) {
                const category = event.category || 'Other';
                categoryCount[category] = (categoryCount[category] || 0) + 1;
            }
        });
        
        const favoriteCategory = Object.keys(categoryCount).reduce((a, b) => 
            categoryCount[a] > categoryCount[b] ? a : b, 'Music'
        );

        // Member since
        const memberSince = user.createdAt ? 
            new Date(user.createdAt).toLocaleDateString() : 
            'Unknown';

        // Update UI
        document.getElementById('userEventsAttended').textContent = eventsAttended;
        document.getElementById('userTotalSpent').textContent = `$${totalSpent.toFixed(2)}`;
        document.getElementById('userFavoriteCategory').textContent = favoriteCategory;
        document.getElementById('userMemberSince').textContent = memberSince;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    getStoredUsers() {
        try {
            const users = localStorage.getItem('bookingTicketUsers');
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('Error parsing stored users:', error);
            return [];
        }
    }

    async simulateApiCall() {
        return new Promise(resolve => {
            setTimeout(resolve, 500 + Math.random() * 1000);
        });
    }

    // Upload profile picture (for future implementation)
    uploadProfilePicture(file) {
        // This would typically upload to a server
        // For now, we'll just store it in localStorage as base64
        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = e.target.result;
            
            // Update user data
            const users = this.getStoredUsers();
            const userIndex = users.findIndex(u => u.id === window.app.user.id);
            
            if (userIndex !== -1) {
                users[userIndex].profilePicture = imageData;
                localStorage.setItem('bookingTicketUsers', JSON.stringify(users));
                
                // Update current session
                window.app.user.profilePicture = imageData;
                localStorage.setItem('bookingTicketUser', JSON.stringify(window.app.user));
                
                window.app.showToast('Profile picture updated!', 'success');
                this.updateProfilePictureDisplay(imageData);
            }
        };
        reader.readAsDataURL(file);
    }

    updateProfilePictureDisplay(imageData) {
        const avatar = document.querySelector('.profile-avatar i');
        if (avatar && imageData) {
            avatar.style.display = 'none';
            const img = document.createElement('img');
            img.src = imageData;
            img.style.width = '120px';
            img.style.height = '120px';
            img.style.borderRadius = '50%';
            img.style.objectFit = 'cover';
            avatar.parentNode.appendChild(img);
        }
    }

    // Export user data
    exportUserData() {
        const user = window.app.user;
        if (!user) return;

        const userData = {
            profile: user,
            bookings: window.bookingManager?.getUserBookings(user.id) || [],
            favorites: window.favoritesManager?.getUserFavorites(user.id) || [],
            notifications: window.notificationsManager?.getStoredNotifications() || []
        };

        const dataStr = JSON.stringify(userData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `bookingticket-data-${user.id}-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        window.app.showToast('User data exported successfully', 'success');
    }

    // Delete user account
    async deleteAccount() {
        if (!confirm('Are you sure you want to delete your account? This action cannot be undone and will remove all your data.')) {
            return;
        }

        const confirmText = prompt('Type "DELETE" to confirm account deletion:');
        if (confirmText !== 'DELETE') {
            window.app.showToast('Account deletion cancelled', 'info');
            return;
        }

        try {
            await this.simulateApiCall();

            const userId = window.app.user.id;

            // Remove user from users list
            const users = this.getStoredUsers();
            const filteredUsers = users.filter(u => u.id !== userId);
            localStorage.setItem('bookingTicketUsers', JSON.stringify(filteredUsers));

            // Remove user's bookings
            const bookings = JSON.parse(localStorage.getItem('bookingTicketBookings') || '[]');
            const filteredBookings = bookings.filter(b => b.userId !== userId);
            localStorage.setItem('bookingTicketBookings', JSON.stringify(filteredBookings));

            // Remove user's favorites
            const favorites = JSON.parse(localStorage.getItem('bookingTicketFavorites') || '[]');
            const filteredFavorites = favorites.filter(f => f.userId !== userId);
            localStorage.setItem('bookingTicketFavorites', JSON.stringify(filteredFavorites));

            // Remove user's notifications
            const notifications = JSON.parse(localStorage.getItem('bookingTicketNotifications') || '[]');
            const filteredNotifications = notifications.filter(n => n.userId !== userId);
            localStorage.setItem('bookingTicketNotifications', JSON.stringify(filteredNotifications));

            // Logout and redirect
            window.app.logout();
            window.app.showToast('Account deleted successfully', 'success');
            
        } catch (error) {
            console.error('Account deletion error:', error);
            window.app.showToast('Failed to delete account', 'error');
        }
    }

    // Generate user activity report
    generateActivityReport() {
        const user = window.app.user;
        if (!user) return null;

        const bookings = window.bookingManager?.getUserBookings(user.id) || [];
        const favorites = window.favoritesManager?.getUserFavorites(user.id) || [];

        const report = {
            user: {
                name: user.name,
                email: user.email,
                memberSince: user.createdAt
            },
            statistics: {
                totalBookings: bookings.length,
                totalSpent: bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0),
                favoriteEvents: favorites.length,
                eventsAttended: bookings.filter(b => b.status === 'completed').length
            },
            recentActivity: bookings
                .sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate))
                .slice(0, 10)
                .map(booking => ({
                    event: booking.eventName,
                    date: booking.bookingDate,
                    amount: booking.totalAmount,
                    status: booking.status
                }))
        };

        return report;
    }
}

// Initialize profile manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.profileManager = new ProfileManager();
});