// Advanced Features Manager - AI Recommendations, Multi-language, Group Booking, etc.
class AdvancedFeaturesManager {
    constructor() {
        this.currentLanguage = 'en';
        this.currentCurrency = 'USD';
        this.aiRecommendations = [];
        this.groupBookingMode = false;
        this.groupMembers = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadUserPreferences();
        this.initializeAI();
    }

    setupEventListeners() {
        // Language selector
        document.addEventListener('click', (e) => {
            if (e.target.closest('.language-btn')) {
                this.toggleLanguageDropdown();
            }
            if (e.target.closest('.language-option')) {
                this.changeLanguage(e.target.closest('.language-option'));
            }
        });

        // Group booking toggle
        document.addEventListener('change', (e) => {
            if (e.target.closest('.toggle-switch')) {
                this.toggleGroupBooking();
            }
        });

        // Group member management
        document.addEventListener('click', (e) => {
            if (e.target.closest('.add-member')) {
                this.addGroupMember();
            }
            if (e.target.closest('.remove-member')) {
                this.removeGroupMember(e.target.closest('.remove-member'));
            }
        });

        // Social actions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.wishlist-btn')) {
                this.toggleWishlist(e.target.closest('.wishlist-btn'));
            }
            if (e.target.closest('.share-btn')) {
                this.shareEvent(e.target.closest('.share-btn'));
            }
            if (e.target.closest('.attending-btn')) {
                this.toggleAttending(e.target.closest('.attending-btn'));
            }
        });

        // Voice search (if supported)
        document.addEventListener('click', (e) => {
            if (e.target.closest('.voice-search-btn')) {
                this.startVoiceSearch();
            }
        });

        // Footer newsletter form
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'newsletterForm') {
                e.preventDefault();
                this.handleNewsletterSignup(e.target);
            }
        });

        // Footer language selector
        document.addEventListener('click', (e) => {
            if (e.target.closest('#footerLanguageBtn')) {
                this.toggleFooterLanguageDropdown();
            }
            if (e.target.closest('#footerLanguageDropdown .language-option')) {
                this.changeLanguage(e.target.closest('.language-option'));
            }
        });

        // Close dropdowns when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.language-selector')) {
                document.querySelectorAll('.language-dropdown').forEach(dropdown => {
                    dropdown.classList.remove('show');
                });
            }
        });
    }

    loadUserPreferences() {
        try {
            const preferences = localStorage.getItem('userPreferences');
            if (preferences) {
                const prefs = JSON.parse(preferences);
                this.currentLanguage = prefs.language || 'en';
                this.currentCurrency = prefs.currency || 'USD';
            }
        } catch (error) {
            console.error('Error loading user preferences:', error);
        }

        this.updateLanguageDisplay();
    }

    // AI Recommendations System
    initializeAI() {
        this.generateAIRecommendations();
    }

    generateAIRecommendations() {
        if (!window.app.user) return;

        // Get user's booking history
        const userBookings = window.bookingManager?.getUserBookings(window.app.user.id) || [];
        const userFavorites = window.favoritesManager?.getFavorites() || [];
        const userReviews = window.reviewsManager?.reviews.filter(r => r.userId === window.app.user.id) || [];

        // Analyze user preferences
        const preferences = this.analyzeUserPreferences(userBookings, userFavorites, userReviews);
        
        // Generate recommendations based on preferences
        this.aiRecommendations = this.createRecommendations(preferences);
        
        this.renderAIRecommendations();
    }

    analyzeUserPreferences(bookings, favorites, reviews) {
        const preferences = {
            categories: {},
            priceRange: { min: 0, max: 1000 },
            timePreference: {},
            locationPreference: {},
            ratingPreference: 0
        };

        // Analyze categories
        [...bookings, ...favorites].forEach(item => {
            const category = item.category || item.eventCategory;
            if (category) {
                preferences.categories[category] = (preferences.categories[category] || 0) + 1;
            }
        });

        // Analyze price range
        if (bookings.length > 0) {
            const prices = bookings.map(b => b.totalAmount || 0);
            preferences.priceRange.min = Math.min(...prices);
            preferences.priceRange.max = Math.max(...prices);
        }

        // Analyze time preferences
        bookings.forEach(booking => {
            if (booking.eventTime) {
                const hour = parseInt(booking.eventTime.split(':')[0]);
                const timeSlot = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
                preferences.timePreference[timeSlot] = (preferences.timePreference[timeSlot] || 0) + 1;
            }
        });

        // Analyze rating preferences
        if (reviews.length > 0) {
            preferences.ratingPreference = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        }

        return preferences;
    }

    createRecommendations(preferences) {
        const allEvents = window.eventsManager?.events || window.app.getMockEvents();
        const recommendations = [];

        // Category-based recommendations
        const topCategories = Object.entries(preferences.categories)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3)
            .map(([category]) => category);

        topCategories.forEach(category => {
            const categoryEvents = allEvents.filter(event => 
                event.category.toLowerCase() === category.toLowerCase()
            );
            
            if (categoryEvents.length > 0) {
                const randomEvent = categoryEvents[Math.floor(Math.random() * categoryEvents.length)];
                recommendations.push({
                    event: randomEvent,
                    reason: `Based on your interest in ${category} events`,
                    confidence: 0.8,
                    type: 'category'
                });
            }
        });

        // Price-based recommendations
        const priceMatchEvents = allEvents.filter(event => {
            const price = this.extractPrice(event.priceRange);
            return price >= preferences.priceRange.min * 0.8 && 
                   price <= preferences.priceRange.max * 1.2;
        });

        if (priceMatchEvents.length > 0) {
            const randomEvent = priceMatchEvents[Math.floor(Math.random() * priceMatchEvents.length)];
            recommendations.push({
                event: randomEvent,
                reason: 'Matches your typical spending range',
                confidence: 0.7,
                type: 'price'
            });
        }

        // Location-based recommendations (nearby events)
        const nearbyEvents = allEvents.filter(event => {
            // Simple location matching - in real app would use geolocation
            return Math.random() > 0.7; // Simulate 30% of events being "nearby"
        });

        if (nearbyEvents.length > 0) {
            const randomEvent = nearbyEvents[Math.floor(Math.random() * nearbyEvents.length)];
            recommendations.push({
                event: randomEvent,
                reason: 'Happening near your location',
                confidence: 0.6,
                type: 'location'
            });
        }

        // Trending events
        const trendingEvents = allEvents.filter(() => Math.random() > 0.8); // Simulate trending
        if (trendingEvents.length > 0) {
            const randomEvent = trendingEvents[Math.floor(Math.random() * trendingEvents.length)];
            recommendations.push({
                event: randomEvent,
                reason: 'Trending in your area',
                confidence: 0.5,
                type: 'trending'
            });
        }

        return recommendations.slice(0, 4); // Limit to 4 recommendations
    }

    renderAIRecommendations() {
        // Add recommendations section to home page
        const homeContainer = document.getElementById('homePage');
        if (!homeContainer || this.aiRecommendations.length === 0) return;

        let recommendationsSection = document.getElementById('aiRecommendations');
        if (!recommendationsSection) {
            recommendationsSection = document.createElement('section');
            recommendationsSection.id = 'aiRecommendations';
            recommendationsSection.className = 'recommendations-section';
            
            // Insert after featured events
            const featuredSection = homeContainer.querySelector('.featured-events');
            if (featuredSection) {
                featuredSection.parentNode.insertBefore(recommendationsSection, featuredSection.nextSibling);
            }
        }

        recommendationsSection.innerHTML = `
            <div class="container">
                <div class="recommendations-header">
                    <h2>
                        <i class="fas fa-robot"></i>
                        AI Recommendations
                    </h2>
                    <div class="ai-badge">Powered by AI</div>
                </div>
                <div class="recommendations-grid">
                    ${this.aiRecommendations.map(rec => this.createRecommendationCard(rec)).join('')}
                </div>
            </div>
        `;
    }

    createRecommendationCard(recommendation) {
        const event = recommendation.event;
        const imageStyle = event.image ? `background-image: url(${event.image})` : '';
        
        return `
            <div class="recommendation-card" onclick="window.app.showEventDetail(${JSON.stringify(event).replace(/"/g, '&quot;')})">
                <div class="recommendation-badge">${Math.round(recommendation.confidence * 100)}% Match</div>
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
                    </div>
                    <div class="event-price">${this.formatPrice(event.priceRange)}</div>
                    <div class="recommendation-reason">
                        <i class="fas fa-lightbulb"></i>
                        ${recommendation.reason}
                    </div>
                </div>
            </div>
        `;
    }

    // Multi-language Support
    toggleLanguageDropdown() {
        const dropdown = document.querySelector('.language-dropdown');
        if (dropdown) {
            dropdown.classList.toggle('show');
        }
    }

    toggleFooterLanguageDropdown() {
        const dropdown = document.getElementById('footerLanguageDropdown');
        if (dropdown) {
            dropdown.classList.toggle('show');
        }
    }

    changeLanguage(option) {
        const language = option.dataset.language;
        const currency = option.dataset.currency;
        
        this.currentLanguage = language;
        this.currentCurrency = currency;
        
        this.saveUserPreferences();
        this.updateLanguageDisplay();
        this.updateFooterLanguageDisplay();
        this.translateInterface();
        
        // Close dropdowns
        document.querySelectorAll('.language-dropdown').forEach(dropdown => {
            dropdown.classList.remove('show');
        });
        
        window.app.showToast(`Language changed to ${option.textContent.split('(')[0].trim()}`, 'success');
    }

    updateLanguageDisplay() {
        const languageBtn = document.querySelector('.language-btn');
        if (languageBtn) {
            const flags = {
                'en': '🇺🇸',
                'id': '🇮🇩',
                'es': '🇪🇸',
                'fr': '🇫🇷',
                'de': '🇩🇪'
            };
            
            languageBtn.innerHTML = `
                <span>${flags[this.currentLanguage] || '🌐'}</span>
                <span>${this.currentLanguage.toUpperCase()}</span>
                <i class="fas fa-chevron-down"></i>
            `;
        }
    }

    updateFooterLanguageDisplay() {
        const footerLanguageBtn = document.getElementById('footerLanguageBtn');
        if (footerLanguageBtn) {
            const flags = {
                'en': '🇺🇸',
                'id': '🇮🇩',
                'es': '🇪🇸',
                'fr': '🇫🇷',
                'de': '🇩🇪'
            };
            
            footerLanguageBtn.innerHTML = `
                <span>${flags[this.currentLanguage] || '🌐'}</span>
                <span>${this.currentLanguage.toUpperCase()}</span>
                <i class="fas fa-chevron-down"></i>
            `;
        }
    }

    translateInterface() {
        // Simple translation system - in real app would use proper i18n library
        const translations = {
            'en': {
                'Discover': 'Discover',
                'Events': 'Events',
                'My Tickets': 'My Tickets',
                'Favorites': 'Favorites',
                'Calendar': 'Calendar',
                'Rewards': 'Rewards'
            },
            'id': {
                'Discover': 'Jelajahi',
                'Events': 'Acara',
                'My Tickets': 'Tiket Saya',
                'Favorites': 'Favorit',
                'Calendar': 'Kalender',
                'Rewards': 'Hadiah'
            },
            'es': {
                'Discover': 'Descubrir',
                'Events': 'Eventos',
                'My Tickets': 'Mis Boletos',
                'Favorites': 'Favoritos',
                'Calendar': 'Calendario',
                'Rewards': 'Recompensas'
            }
        };

        const currentTranslations = translations[this.currentLanguage] || translations['en'];
        
        // Update navigation text
        document.querySelectorAll('.nav-link span').forEach(span => {
            const text = span.textContent.trim();
            if (currentTranslations[text]) {
                span.textContent = currentTranslations[text];
            }
        });
    }

    formatPrice(priceRange) {
        const price = this.extractPrice(priceRange);
        const currencies = {
            'USD': '$',
            'IDR': 'Rp',
            'EUR': '€',
            'GBP': '£'
        };
        
        const symbol = currencies[this.currentCurrency] || '$';
        const convertedPrice = this.convertCurrency(price, 'USD', this.currentCurrency);
        
        return `${symbol}${convertedPrice.toLocaleString()}`;
    }

    convertCurrency(amount, fromCurrency, toCurrency) {
        // Simple currency conversion - in real app would use live exchange rates
        const rates = {
            'USD': 1,
            'IDR': 15000,
            'EUR': 0.85,
            'GBP': 0.75
        };
        
        const usdAmount = amount / rates[fromCurrency];
        return Math.round(usdAmount * rates[toCurrency]);
    }

    extractPrice(priceRange) {
        const match = priceRange.match(/\$(\d+)/);
        return match ? parseInt(match[1]) : 50;
    }

    // Group Booking System
    toggleGroupBooking() {
        this.groupBookingMode = !this.groupBookingMode;
        
        const groupSection = document.querySelector('.group-booking-section');
        if (groupSection) {
            groupSection.style.display = this.groupBookingMode ? 'block' : 'none';
        }
        
        if (this.groupBookingMode) {
            this.initializeGroupBooking();
        } else {
            this.groupMembers = [];
        }
    }

    initializeGroupBooking() {
        // Add current user as first member
        if (window.app.user && this.groupMembers.length === 0) {
            this.groupMembers.push({
                id: window.app.user.id,
                name: window.app.user.name,
                email: window.app.user.email,
                isOrganizer: true
            });
        }
        
        this.renderGroupMembers();
    }

    addGroupMember() {
        const memberInput = document.querySelector('.member-input input');
        if (!memberInput || !memberInput.value.trim()) return;
        
        const email = memberInput.value.trim();
        
        // Check if member already exists
        if (this.groupMembers.some(member => member.email === email)) {
            window.app.showToast('Member already added', 'warning');
            return;
        }
        
        const newMember = {
            id: window.app.generateId(),
            name: email.split('@')[0], // Use email prefix as name
            email: email,
            isOrganizer: false
        };
        
        this.groupMembers.push(newMember);
        memberInput.value = '';
        this.renderGroupMembers();
        
        window.app.showToast('Member added to group', 'success');
    }

    removeGroupMember(button) {
        const memberId = button.dataset.memberId;
        this.groupMembers = this.groupMembers.filter(member => member.id !== memberId);
        this.renderGroupMembers();
        
        window.app.showToast('Member removed from group', 'success');
    }

    renderGroupMembers() {
        const container = document.querySelector('.group-members');
        if (!container) return;
        
        container.innerHTML = this.groupMembers.map(member => `
            <div class="member-input">
                <input type="email" value="${member.email}" readonly>
                <span class="member-role">${member.isOrganizer ? 'Organizer' : 'Member'}</span>
                ${!member.isOrganizer ? `
                    <button class="remove-member" data-member-id="${member.id}">
                        <i class="fas fa-times"></i>
                    </button>
                ` : ''}
            </div>
        `).join('') + `
            <div class="member-input">
                <input type="email" placeholder="Enter member email">
                <button class="add-member">
                    <i class="fas fa-plus"></i>
                    Add
                </button>
            </div>
        `;
    }

    // Social Features
    toggleWishlist(button) {
        const eventId = button.dataset.eventId;
        if (!eventId) return;
        
        if (window.favoritesManager) {
            window.favoritesManager.toggleFavorite(eventId);
            button.classList.toggle('active');
            
            const icon = button.querySelector('i');
            if (button.classList.contains('active')) {
                icon.className = 'fas fa-heart';
                window.app.showToast('Added to wishlist', 'success');
            } else {
                icon.className = 'far fa-heart';
                window.app.showToast('Removed from wishlist', 'success');
            }
        }
    }

    shareEvent(button) {
        const eventId = button.dataset.eventId;
        if (!eventId) return;
        
        const event = this.getEventById(eventId);
        if (!event) return;
        
        // Award points for sharing
        if (window.loyaltyManager) {
            window.loyaltyManager.onEventShare(eventId);
        }
        
        window.app.shareEvent(eventId);
    }

    toggleAttending(button) {
        const eventId = button.dataset.eventId;
        if (!eventId || !window.app.user) return;
        
        // Toggle attending status
        const attendingEvents = this.getAttendingEvents();
        const isAttending = attendingEvents.includes(eventId);
        
        if (isAttending) {
            const index = attendingEvents.indexOf(eventId);
            attendingEvents.splice(index, 1);
            button.classList.remove('active');
            button.innerHTML = '<i class="fas fa-calendar-plus"></i>';
            window.app.showToast('Removed from attending', 'success');
        } else {
            attendingEvents.push(eventId);
            button.classList.add('active');
            button.innerHTML = '<i class="fas fa-calendar-check"></i>';
            window.app.showToast('Marked as attending', 'success');
        }
        
        localStorage.setItem(`attending_${window.app.user.id}`, JSON.stringify(attendingEvents));
        this.updateAttendingCount(eventId);
    }

    getAttendingEvents() {
        if (!window.app.user) return [];
        
        try {
            const attending = localStorage.getItem(`attending_${window.app.user.id}`);
            return attending ? JSON.parse(attending) : [];
        } catch (error) {
            console.error('Error loading attending events:', error);
            return [];
        }
    }

    updateAttendingCount(eventId) {
        // Simulate updating attending count
        const countElement = document.querySelector(`[data-event-id="${eventId}"] .attending-count`);
        if (countElement) {
            const currentCount = parseInt(countElement.textContent) || 0;
            const attendingEvents = this.getAttendingEvents();
            const isAttending = attendingEvents.includes(eventId);
            
            countElement.textContent = isAttending ? currentCount + 1 : Math.max(0, currentCount - 1);
        }
    }

    // Voice Search
    startVoiceSearch() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            window.app.showToast('Voice search not supported in this browser', 'error');
            return;
        }
        
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = this.currentLanguage === 'id' ? 'id-ID' : 'en-US';
        
        recognition.onstart = () => {
            window.app.showToast('Listening... Speak now', 'info');
        };
        
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            const searchInput = document.getElementById('searchInput');
            
            if (searchInput) {
                searchInput.value = transcript;
                searchInput.dispatchEvent(new Event('input'));
            }
            
            window.app.showToast(`Searching for: "${transcript}"`, 'success');
        };
        
        recognition.onerror = (event) => {
            window.app.showToast('Voice search error. Please try again.', 'error');
        };
        
        recognition.start();
    }

    // Utility methods
    getEventById(eventId) {
        if (window.eventsManager?.events) {
            const event = window.eventsManager.events.find(e => e.id === eventId);
            if (event) return event;
        }
        
        const mockEvents = window.app.getMockEvents();
        return mockEvents.find(e => e.id === eventId);
    }

    saveUserPreferences() {
        const preferences = {
            language: this.currentLanguage,
            currency: this.currentCurrency,
            lastUpdated: new Date().toISOString()
        };
        
        try {
            localStorage.setItem('userPreferences', JSON.stringify(preferences));
        } catch (error) {
            console.error('Error saving user preferences:', error);
        }
    }

    // Enhanced event cards with social features
    enhanceEventCards() {
        const eventCards = document.querySelectorAll('.event-card');
        
        eventCards.forEach(card => {
            const eventId = card.dataset.eventId;
            if (!eventId) return;
            
            // Add social actions if not already present
            let actionsContainer = card.querySelector('.event-actions');
            if (!actionsContainer) {
                actionsContainer = document.createElement('div');
                actionsContainer.className = 'event-actions';
                card.appendChild(actionsContainer);
            }
            
            // Add wishlist button
            const wishlistBtn = document.createElement('button');
            wishlistBtn.className = 'social-btn wishlist-btn';
            wishlistBtn.dataset.eventId = eventId;
            wishlistBtn.innerHTML = '<i class="far fa-heart"></i>';
            wishlistBtn.title = 'Add to Wishlist';
            
            // Add share button
            const shareBtn = document.createElement('button');
            shareBtn.className = 'social-btn share-btn';
            shareBtn.dataset.eventId = eventId;
            shareBtn.innerHTML = '<i class="fas fa-share"></i>';
            shareBtn.title = 'Share Event';
            
            // Add attending button
            const attendingBtn = document.createElement('button');
            attendingBtn.className = 'social-btn attending-btn';
            attendingBtn.dataset.eventId = eventId;
            attendingBtn.innerHTML = '<i class="fas fa-calendar-plus"></i>';
            attendingBtn.title = 'Mark as Attending';
            
            const socialActions = document.createElement('div');
            socialActions.className = 'event-social-actions';
            socialActions.appendChild(wishlistBtn);
            socialActions.appendChild(shareBtn);
            socialActions.appendChild(attendingBtn);
            
            // Add attending count
            const attendingCount = document.createElement('div');
            attendingCount.className = 'attending-count';
            attendingCount.innerHTML = `<i class="fas fa-users"></i> ${Math.floor(Math.random() * 100)} attending`;
            
            actionsContainer.appendChild(socialActions);
            actionsContainer.appendChild(attendingCount);
        });
    }

    // Initialize advanced features for existing events
    initializeAdvancedFeatures() {
        // Enhance existing event cards
        this.enhanceEventCards();
        
        // Generate AI recommendations
        this.generateAIRecommendations();
        
        // Update language display
        this.updateLanguageDisplay();
        this.updateFooterLanguageDisplay();
    }

    // Newsletter Signup
    handleNewsletterSignup(form) {
        const emailInput = form.querySelector('input[type="email"]');
        const email = emailInput.value.trim();
        
        if (!email) {
            window.app.showToast('Please enter your email address', 'warning');
            return;
        }
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            window.app.showToast('Please enter a valid email address', 'error');
            return;
        }
        
        // Simulate newsletter signup
        const button = form.querySelector('button');
        const originalContent = button.innerHTML;
        
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        button.disabled = true;
        
        setTimeout(() => {
            // Save to localStorage (in real app would send to server)
            const subscribers = JSON.parse(localStorage.getItem('newsletterSubscribers') || '[]');
            
            if (subscribers.includes(email)) {
                window.app.showToast('You are already subscribed to our newsletter', 'info');
            } else {
                subscribers.push(email);
                localStorage.setItem('newsletterSubscribers', JSON.stringify(subscribers));
                window.app.showToast('Successfully subscribed to newsletter!', 'success');
                emailInput.value = '';
                
                // Award loyalty points if user is logged in
                if (window.loyaltyManager && window.app.user) {
                    window.loyaltyManager.awardPoints(50, 'Newsletter subscription');
                }
            }
            
            button.innerHTML = originalContent;
            button.disabled = false;
        }, 1500);
    }
}

// Initialize advanced features manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.advancedFeaturesManager = new AdvancedFeaturesManager();
    
    // Initialize features after other managers are loaded
    setTimeout(() => {
        window.advancedFeaturesManager.initializeAdvancedFeatures();
    }, 1000);
});