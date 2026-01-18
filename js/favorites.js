// Favorites Manager
class FavoritesManager {
    constructor() {
        this.favorites = [];
        this.init();
    }

    init() {
        this.loadFavorites();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Favorite button clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('.favorite-remove')) {
                const eventId = e.target.closest('.favorite-remove').dataset.eventId;
                this.removeFavorite(eventId);
            }
        });
    }

    loadFavorites() {
        if (!window.authManager?.isAuthenticated()) {
            return;
        }

        const container = document.getElementById('favoritesContainer');
        const empty = document.getElementById('favoritesEmpty');

        if (!container) return;

        this.favorites = this.getStoredFavorites();

        if (this.favorites.length === 0) {
            container.style.display = 'none';
            empty.style.display = 'block';
            return;
        }

        container.style.display = 'grid';
        empty.style.display = 'none';

        // Get event details for favorites
        const favoriteEvents = this.favorites.map(fav => {
            const event = this.getEventById(fav.eventId);
            return event ? { ...event, favoriteId: fav.id } : null;
        }).filter(Boolean);

        container.innerHTML = favoriteEvents.map(event => 
            this.createFavoriteCard(event)
        ).join('');
    }

    createFavoriteCard(event) {
        const imageStyle = event.image ? `background-image: url(${event.image})` : '';
        
        return `
            <div class="favorite-card">
                <button class="favorite-remove" data-event-id="${event.id}">
                    <i class="fas fa-times"></i>
                </button>
                <div class="event-card" onclick="app.showEventDetail(${JSON.stringify(event).replace(/"/g, '&quot;')})">
                    <div class="event-image" style="${imageStyle}"></div>
                    <div class="event-content">
                        <h3 class="event-title">${event.name}</h3>
                        <div class="event-meta">
                            <div class="event-meta-item">
                                <i class="fas fa-calendar"></i>
                                <span>${window.app.formatDate(event.date)} at ${event.time}</span>
                            </div>
                            <div class="event-meta-item">
                                <i class="fas fa-map-marker-alt"></i>
                                <span>${event.venue}, ${event.city}</span>
                            </div>
                            <div class="event-meta-item">
                                <i class="fas fa-tag"></i>
                                <span>${event.category}</span>
                            </div>
                        </div>
                        <div class="event-price">${event.priceRange}</div>
                    </div>
                </div>
            </div>
        `;
    }

    addFavorite(eventId) {
        if (!window.authManager?.isAuthenticated()) {
            window.app.showToast('Please login to add favorites', 'warning');
            return false;
        }

        const event = this.getEventById(eventId);
        if (!event) {
            window.app.showToast('Event not found', 'error');
            return false;
        }

        // Check if already in favorites
        if (this.isFavorite(eventId)) {
            window.app.showToast('Event already in favorites', 'info');
            return false;
        }

        const favorite = {
            id: window.app.generateId(),
            userId: window.app.user.id,
            eventId: eventId,
            addedAt: new Date().toISOString()
        };

        this.favorites.push(favorite);
        this.saveFavorites();
        
        window.app.showToast('Added to favorites!', 'success');
        this.updateFavoriteButton(eventId, true);
        
        return true;
    }

    removeFavorite(eventId) {
        const favoriteIndex = this.favorites.findIndex(fav => 
            fav.eventId === eventId && fav.userId === window.app.user?.id
        );

        if (favoriteIndex === -1) {
            window.app.showToast('Favorite not found', 'error');
            return false;
        }

        this.favorites.splice(favoriteIndex, 1);
        this.saveFavorites();
        
        window.app.showToast('Removed from favorites', 'success');
        this.updateFavoriteButton(eventId, false);
        
        // Refresh favorites page if currently viewing
        if (window.app.currentPage === 'favorites') {
            this.loadFavorites();
        }
        
        return true;
    }

    toggleFavorite(eventId) {
        if (this.isFavorite(eventId)) {
            return this.removeFavorite(eventId);
        } else {
            return this.addFavorite(eventId);
        }
    }

    isFavorite(eventId) {
        return this.favorites.some(fav => 
            fav.eventId === eventId && fav.userId === window.app.user?.id
        );
    }

    updateFavoriteButton(eventId, isFavorite) {
        const button = document.querySelector(`[onclick*="toggleFavorite('${eventId}')"]`);
        const icon = document.getElementById(`favoriteIcon-${eventId}`);
        
        if (button) {
            if (isFavorite) {
                button.innerHTML = '<i class="fas fa-heart" style="color: var(--error-color);"></i> Remove from Favorites';
                button.classList.remove('btn-outline');
                button.classList.add('btn-secondary');
            } else {
                button.innerHTML = '<i class="fas fa-heart"></i> Add to Favorites';
                button.classList.remove('btn-secondary');
                button.classList.add('btn-outline');
            }
        }
        
        if (icon) {
            icon.style.color = isFavorite ? 'var(--error-color)' : '';
        }
    }

    getEventById(eventId) {
        // Try to get from events manager first
        if (window.eventsManager?.events) {
            const event = window.eventsManager.events.find(e => e.id === eventId);
            if (event) return event;
        }

        // Fallback to mock events
        const mockEvents = window.app.getMockEvents();
        return mockEvents.find(e => e.id === eventId);
    }

    getStoredFavorites() {
        try {
            const favorites = localStorage.getItem('bookingTicketFavorites');
            const allFavorites = favorites ? JSON.parse(favorites) : [];
            
            // Return only current user's favorites
            return window.app.user ? 
                allFavorites.filter(fav => fav.userId === window.app.user.id) : 
                [];
        } catch (error) {
            console.error('Error parsing stored favorites:', error);
            return [];
        }
    }

    saveFavorites() {
        try {
            // Get all favorites from storage
            const allFavorites = JSON.parse(localStorage.getItem('bookingTicketFavorites') || '[]');
            
            // Remove current user's favorites
            const otherUsersFavorites = allFavorites.filter(fav => 
                fav.userId !== window.app.user?.id
            );
            
            // Add current user's updated favorites
            const updatedFavorites = [...otherUsersFavorites, ...this.favorites];
            
            localStorage.setItem('bookingTicketFavorites', JSON.stringify(updatedFavorites));
        } catch (error) {
            console.error('Error saving favorites:', error);
        }
    }

    getUserFavorites(userId) {
        const allFavorites = JSON.parse(localStorage.getItem('bookingTicketFavorites') || '[]');
        return allFavorites.filter(fav => fav.userId === userId);
    }

    getFavoriteStats() {
        const stats = {
            total: this.favorites.length,
            categories: {},
            recentlyAdded: this.favorites
                .sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt))
                .slice(0, 5)
        };

        // Count by category
        this.favorites.forEach(fav => {
            const event = this.getEventById(fav.eventId);
            if (event) {
                const category = event.category || 'Other';
                stats.categories[category] = (stats.categories[category] || 0) + 1;
            }
        });

        return stats;
    }

    exportFavorites() {
        const favoriteEvents = this.favorites.map(fav => {
            const event = this.getEventById(fav.eventId);
            return {
                ...fav,
                eventDetails: event
            };
        });

        const dataStr = JSON.stringify(favoriteEvents, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `favorites-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        window.app.showToast('Favorites exported successfully', 'success');
    }

    clearAllFavorites() {
        if (!confirm('Are you sure you want to remove all favorites? This action cannot be undone.')) {
            return;
        }

        this.favorites = [];
        this.saveFavorites();
        
        window.app.showToast('All favorites cleared', 'success');
        
        if (window.app.currentPage === 'favorites') {
            this.loadFavorites();
        }
    }
}

// Initialize favorites manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.favoritesManager = new FavoritesManager();
});