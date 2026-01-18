// Main Application Controller
class App {
    constructor() {
        this.currentPage = 'home';
        this.user = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthState();
        this.showPage('home');
        this.loadFeaturedEvents();
    }

    setupEventListeners() {
        // Navigation
        document.addEventListener('click', (e) => {
            const pageLink = e.target.closest('[data-page]');
            if (pageLink) {
                e.preventDefault();
                const page = pageLink.dataset.page;
                this.showPage(page);
            }
        });

        // Mobile navigation toggle
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        navToggle?.addEventListener('click', () => {
            navMenu.classList.toggle('show');
        });

        // User dropdown
        const userBtn = document.getElementById('userBtn');
        const userDropdown = document.getElementById('userDropdown');
        
        userBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('show');
        });

        // Navigation dropdown functionality
        this.setupNavigationDropdowns();

        document.addEventListener('click', () => {
            userDropdown?.classList.remove('show');
            // Close all navigation dropdowns
            document.querySelectorAll('.nav-dropdown-menu').forEach(menu => {
                menu.classList.remove('show');
            });
        });

        // Logout
        document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });

        // Modal controls
        this.setupModalControls();

        // Back button
        document.getElementById('backBtn')?.addEventListener('click', () => {
            this.showPage('events');
        });
    }

    setupNavigationDropdowns() {
        // Handle dropdown button clicks for mobile
        const dropdownBtns = document.querySelectorAll('.nav-dropdown-btn');
        
        dropdownBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const dropdown = btn.closest('.nav-dropdown');
                const menu = dropdown.querySelector('.nav-dropdown-menu');
                
                // Close other dropdowns
                document.querySelectorAll('.nav-dropdown-menu').forEach(otherMenu => {
                    if (otherMenu !== menu) {
                        otherMenu.classList.remove('show');
                    }
                });
                
                // Toggle current dropdown
                menu.classList.toggle('show');
            });
        });

        // Handle mobile navigation toggle
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                navMenu.classList.toggle('show');
                
                // Update toggle icon
                const icon = navToggle.querySelector('i');
                if (navMenu.classList.contains('show')) {
                    icon.className = 'fas fa-times';
                } else {
                    icon.className = 'fas fa-bars';
                }
            });
        }

        // Close mobile menu when clicking on nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu?.classList.remove('show');
                const navToggle = document.getElementById('navToggle');
                const icon = navToggle?.querySelector('i');
                if (icon) {
                    icon.className = 'fas fa-bars';
                }
            });
        });
    }

    setupModalControls() {
        // Booking modal
        const bookingModal = document.getElementById('bookingModal');
        const closeBookingModal = document.getElementById('closeBookingModal');
        
        closeBookingModal?.addEventListener('click', () => {
            this.hideModal('bookingModal');
        });

        bookingModal?.addEventListener('click', (e) => {
            if (e.target === bookingModal) {
                this.hideModal('bookingModal');
            }
        });

        // Ticket modal
        const ticketModal = document.getElementById('ticketModal');
        const closeTicketModal = document.getElementById('closeTicketModal');
        
        closeTicketModal?.addEventListener('click', () => {
            this.hideModal('ticketModal');
        });

        ticketModal?.addEventListener('click', (e) => {
            if (e.target === ticketModal) {
                this.hideModal('ticketModal');
            }
        });
    }

    showPage(pageName) {
        // Check authentication for protected pages
        const protectedPages = ['tickets', 'scan', 'profile', 'history', 'settings'];
        if (protectedPages.includes(pageName) && !this.user) {
            this.showToast('Please login to access this page', 'warning');
            this.showPage('login');
            return;
        }

        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Show target page
        const targetPage = document.getElementById(`${pageName}Page`);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = pageName;
            
            // Update navigation
            this.updateNavigation();
            
            // Load page-specific content
            this.loadPageContent(pageName);
            
            // Close mobile menu
            document.getElementById('navMenu')?.classList.remove('show');
        }
    }

    updateNavigation() {
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === this.currentPage) {
                link.classList.add('active');
            }
        });

        // Show/hide auth elements
        const authRequired = document.querySelectorAll('.auth-required');
        const guestOnly = document.querySelectorAll('.guest-only');
        
        if (this.user) {
            authRequired.forEach(el => el.style.display = '');
            guestOnly.forEach(el => el.style.display = 'none');
            
            // Update user name
            const userName = document.getElementById('userName');
            if (userName) {
                userName.textContent = this.user.name;
            }
        } else {
            authRequired.forEach(el => el.style.display = 'none');
            guestOnly.forEach(el => el.style.display = '');
        }
    }

    loadPageContent(pageName) {
        switch (pageName) {
            case 'events':
                if (window.eventsManager) {
                    window.eventsManager.loadEvents();
                }
                break;
            case 'tickets':
                if (window.ticketsManager) {
                    window.ticketsManager.loadTickets();
                }
                break;
            case 'scan':
                if (window.scannerManager) {
                    window.scannerManager.init();
                }
                break;
            case 'favorites':
                if (window.favoritesManager) {
                    window.favoritesManager.loadFavorites();
                }
                break;
            case 'notifications':
                if (window.notificationsManager) {
                    window.notificationsManager.loadNotifications();
                }
                break;
            case 'profile':
                if (window.profileManager) {
                    window.profileManager.loadProfile();
                }
                break;
            case 'history':
                this.loadBookingHistory();
                break;
            case 'settings':
                if (window.settingsManager) {
                    window.settingsManager.loadSettings();
                }
                break;
            case 'calendar':
                if (window.calendarManager) {
                    window.calendarManager.refresh();
                }
                break;
            case 'reviews':
                if (window.reviewsManager) {
                    window.reviewsManager.loadReviews();
                }
                break;
            case 'rewards':
                if (window.loyaltyManager) {
                    window.loyaltyManager.updateDisplay();
                }
                break;
            case 'organizer':
                if (window.organizerManager) {
                    window.organizerManager.loadOrganizerData();
                }
                break;
        }
    }

    async loadFeaturedEvents() {
        const container = document.getElementById('featuredEvents');
        if (!container) return;

        try {
            // Show loading skeleton
            container.innerHTML = `
                <div class="skeleton-card"></div>
                <div class="skeleton-card"></div>
                <div class="skeleton-card"></div>
            `;

            // Load events from API
            const events = await this.fetchEvents({ limit: 3 });
            
            if (events.length > 0) {
                container.innerHTML = events.map(event => this.createEventCard(event)).join('');
                
                // Add click listeners
                container.querySelectorAll('.event-card').forEach((card, index) => {
                    card.addEventListener('click', () => {
                        this.showEventDetail(events[index]);
                    });
                });
            } else {
                container.innerHTML = '<p class="text-center text-muted">No featured events available</p>';
            }
        } catch (error) {
            console.error('Error loading featured events:', error);
            container.innerHTML = '<p class="text-center text-error">Failed to load events</p>';
        }
    }

    async fetchEvents(options = {}) {
        try {
            const { keyword = '', location = '', category = '', date = '', limit = 20 } = options;
            
            // Ticketmaster API configuration
            const apiKey = 'YOUR_TICKETMASTER_API_KEY'; // Replace with actual API key
            const baseUrl = 'https://app.ticketmaster.com/discovery/v2/events.json';
            
            const params = new URLSearchParams({
                apikey: apiKey,
                size: limit,
                sort: 'date,asc'
            });

            if (keyword) params.append('keyword', keyword);
            if (location) params.append('city', location);
            if (category) params.append('classificationName', category);
            if (date) params.append('startDateTime', `${date}T00:00:00Z`);

            const response = await fetch(`${baseUrl}?${params}`);
            
            if (!response.ok) {
                throw new Error('Failed to fetch events');
            }

            const data = await response.json();
            
            // Transform API data to our format
            return this.transformEventData(data._embedded?.events || []);
        } catch (error) {
            console.error('API Error:', error);
            // Return mock data for demo purposes
            return this.getMockEvents(options);
        }
    }

    transformEventData(apiEvents) {
        return apiEvents.map(event => ({
            id: event.id,
            name: event.name,
            date: event.dates?.start?.localDate || new Date().toISOString().split('T')[0],
            time: event.dates?.start?.localTime || '20:00',
            venue: event._embedded?.venues?.[0]?.name || 'TBA',
            city: event._embedded?.venues?.[0]?.city?.name || 'TBA',
            image: event.images?.[0]?.url || '',
            description: event.info || event.pleaseNote || 'No description available',
            category: event.classifications?.[0]?.segment?.name || 'General',
            priceRange: event.priceRanges?.[0] ? 
                `$${event.priceRanges[0].min} - $${event.priceRanges[0].max}` : 
                'Price TBA',
            url: event.url
        }));
    }

    getMockEvents(options = {}) {
        const mockEvents = [
            {
                id: 'mock-1',
                name: 'Summer Music Festival 2026',
                date: '2026-07-15',
                time: '18:00',
                venue: 'Central Park',
                city: 'New York',
                image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=300&fit=crop',
                description: 'Join us for an unforgettable evening of music featuring top artists from around the world.',
                category: 'Music',
                priceRange: '$50 - $150',
                url: '#'
            },
            {
                id: 'mock-2',
                name: 'Basketball Championship',
                date: '2026-08-20',
                time: '19:30',
                venue: 'Madison Square Garden',
                city: 'New York',
                image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=300&fit=crop',
                description: 'Experience the excitement of professional basketball at its finest.',
                category: 'Sports',
                priceRange: '$75 - $300',
                url: '#'
            },
            {
                id: 'mock-3',
                name: 'Broadway Musical Night',
                date: '2026-09-10',
                time: '20:00',
                venue: 'Broadway Theater',
                city: 'New York',
                image: 'https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=400&h=300&fit=crop',
                description: 'A spectacular musical performance featuring award-winning songs and performances.',
                category: 'Arts',
                priceRange: '$80 - $200',
                url: '#'
            },
            {
                id: 'mock-4',
                name: 'Tech Conference 2026',
                date: '2026-10-05',
                time: '09:00',
                venue: 'Convention Center',
                city: 'Los Angeles',
                image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=300&fit=crop',
                description: 'Learn about the latest innovations in technology from industry leaders.',
                category: 'Business',
                priceRange: '$100 - $500',
                url: '#'
            },
            {
                id: 'mock-5',
                name: 'Food & Wine Festival',
                date: '2026-11-12',
                time: '12:00',
                venue: 'Waterfront Park',
                city: 'Miami',
                image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop',
                description: 'Taste amazing dishes and wines from renowned chefs and wineries.',
                category: 'Food',
                priceRange: '$60 - $120',
                url: '#'
            },
            {
                id: 'mock-6',
                name: 'Comedy Night Special',
                date: '2026-12-01',
                time: '21:00',
                venue: 'Comedy Club',
                city: 'Chicago',
                image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=300&fit=crop',
                description: 'Laugh out loud with top comedians performing their best material.',
                category: 'Comedy',
                priceRange: '$30 - $80',
                url: '#'
            }
        ];

        // Apply filters
        let filteredEvents = mockEvents;

        if (options.keyword) {
            const keyword = options.keyword.toLowerCase();
            filteredEvents = filteredEvents.filter(event => 
                event.name.toLowerCase().includes(keyword) ||
                event.description.toLowerCase().includes(keyword)
            );
        }

        if (options.category) {
            filteredEvents = filteredEvents.filter(event => 
                event.category.toLowerCase() === options.category.toLowerCase()
            );
        }

        if (options.location) {
            filteredEvents = filteredEvents.filter(event => 
                event.city.toLowerCase().includes(options.location.toLowerCase())
            );
        }

        if (options.date) {
            filteredEvents = filteredEvents.filter(event => 
                event.date === options.date
            );
        }

        return filteredEvents.slice(0, options.limit || 20);
    }

    createEventCard(event) {
        const imageStyle = event.image ? `background-image: url(${event.image})` : '';
        
        return `
            <div class="event-card" data-event-id="${event.id}">
                <div class="event-image" style="${imageStyle}"></div>
                <div class="event-content">
                    <h3 class="event-title">${event.name}</h3>
                    <div class="event-meta">
                        <div class="event-meta-item">
                            <i class="fas fa-calendar"></i>
                            <span>${this.formatDate(event.date)} at ${event.time}</span>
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
        `;
    }

    showEventDetail(event) {
        const container = document.getElementById('eventDetail');
        if (!container) return;

        const imageStyle = event.image ? `background-image: url(${event.image})` : '';
        
        container.innerHTML = `
            <div class="event-detail-image" style="${imageStyle}"></div>
            <div class="event-detail-content">
                <h1>${event.name}</h1>
                <div class="event-detail-meta">
                    <div class="event-detail-meta-item">
                        <i class="fas fa-calendar"></i>
                        <span>${this.formatDate(event.date)} at ${event.time}</span>
                    </div>
                    <div class="event-detail-meta-item">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${event.venue}, ${event.city}</span>
                    </div>
                    <div class="event-detail-meta-item">
                        <i class="fas fa-tag"></i>
                        <span>${event.category}</span>
                    </div>
                    <div class="event-detail-meta-item">
                        <i class="fas fa-dollar-sign"></i>
                        <span>${event.priceRange}</span>
                    </div>
                </div>
                <div class="event-description">
                    <p>${event.description}</p>
                </div>
                <button class="btn btn-primary" onclick="app.showBookingModal('${event.id}')">
                    <i class="fas fa-ticket-alt"></i>
                    Book Tickets
                </button>
            </div>
        `;

        this.showPage('eventDetail');
    }

    showBookingModal(eventId) {
        if (!this.user) {
            this.showToast('Please login to book tickets', 'warning');
            this.showPage('login');
            return;
        }

        if (window.bookingManager) {
            window.bookingManager.showBookingModal(eventId);
        }
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = '';
        }
    }

    checkAuthState() {
        const userData = localStorage.getItem('bookingTicketUser');
        if (userData) {
            try {
                this.user = JSON.parse(userData);
                this.updateNavigation();
            } catch (error) {
                console.error('Error parsing user data:', error);
                localStorage.removeItem('bookingTicketUser');
            }
        }
    }

    login(userData) {
        this.user = userData;
        localStorage.setItem('bookingTicketUser', JSON.stringify(userData));
        this.updateNavigation();
        this.showToast('Login successful!', 'success');
        this.showPage('home');
    }

    logout() {
        this.user = null;
        localStorage.removeItem('bookingTicketUser');
        this.updateNavigation();
        this.showToast('Logged out successfully', 'success');
        this.showPage('home');
    }

    showToast(message, type = 'info', duration = 5000) {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toastId = 'toast-' + Date.now();
        const iconMap = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.id = toastId;
        toast.innerHTML = `
            <i class="toast-icon ${iconMap[type] || iconMap.info}"></i>
            <div class="toast-message">${message}</div>
            <button class="toast-close" onclick="app.hideToast('${toastId}')">
                <i class="fas fa-times"></i>
            </button>
        `;

        container.appendChild(toast);

        // Show toast
        setTimeout(() => toast.classList.add('show'), 100);

        // Auto hide
        setTimeout(() => this.hideToast(toastId), duration);
    }

    hideToast(toastId) {
        const toast = document.getElementById(toastId);
        if (toast) {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatTime(timeString) {
        const [hours, minutes] = timeString.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes));
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // New methods for additional features
    toggleFavorite(eventId) {
        if (window.favoritesManager) {
            window.favoritesManager.toggleFavorite(eventId);
        }
    }

    shareEvent(eventId) {
        const event = this.getEventById(eventId);
        if (!event) {
            this.showToast('Event not found', 'error');
            return;
        }

        this.showShareModal(event);
    }

    showShareModal(event) {
        const modalBody = document.getElementById('shareModalBody');
        if (!modalBody) return;

        const eventUrl = `${window.location.origin}${window.location.pathname}#event-${event.id}`;
        const shareText = `Check out this amazing event: ${event.name} on ${this.formatDate(event.date)} at ${event.venue}!`;

        modalBody.innerHTML = `
            <div class="share-options">
                <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(eventUrl)}" target="_blank" class="share-option">
                    <i class="fab fa-twitter" style="color: #1da1f2;"></i>
                    <span>Twitter</span>
                </a>
                <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}" target="_blank" class="share-option">
                    <i class="fab fa-facebook" style="color: #4267b2;"></i>
                    <span>Facebook</span>
                </a>
                <a href="https://wa.me/?text=${encodeURIComponent(shareText + ' ' + eventUrl)}" target="_blank" class="share-option">
                    <i class="fab fa-whatsapp" style="color: #25d366;"></i>
                    <span>WhatsApp</span>
                </a>
                <a href="mailto:?subject=${encodeURIComponent(event.name)}&body=${encodeURIComponent(shareText + '\n\n' + eventUrl)}" class="share-option">
                    <i class="fas fa-envelope" style="color: #ea4335;"></i>
                    <span>Email</span>
                </a>
            </div>
            <div class="share-link">
                <input type="text" value="${eventUrl}" readonly id="shareUrl">
                <button class="copy-btn" onclick="app.copyToClipboard('shareUrl')">
                    <i class="fas fa-copy"></i>
                    Copy
                </button>
            </div>
        `;

        this.showModal('shareModal');
    }

    copyToClipboard(inputId) {
        const input = document.getElementById(inputId);
        if (input) {
            input.select();
            document.execCommand('copy');
            this.showToast('Link copied to clipboard!', 'success');
        }
    }

    getEventById(eventId) {
        // Try events manager first
        if (window.eventsManager?.events) {
            const event = window.eventsManager.events.find(e => e.id === eventId);
            if (event) return event;
        }

        // Fallback to mock events
        const mockEvents = this.getMockEvents();
        return mockEvents.find(e => e.id === eventId);
    }

    loadBookingHistory() {
        if (!this.user) return;

        const container = document.getElementById('historyContainer');
        const empty = document.getElementById('historyEmpty');
        
        if (!container) return;

        const bookings = window.bookingManager?.getUserBookings(this.user.id) || [];

        if (bookings.length === 0) {
            container.style.display = 'none';
            empty.style.display = 'block';
            return;
        }

        container.style.display = 'block';
        empty.style.display = 'none';

        // Sort by booking date (newest first)
        const sortedBookings = bookings.sort((a, b) => 
            new Date(b.bookingDate) - new Date(a.bookingDate)
        );

        container.innerHTML = sortedBookings.map(booking => 
            this.createHistoryItem(booking)
        ).join('');
    }

    createHistoryItem(booking) {
        const bookingDate = new Date(booking.bookingDate);
        const eventDate = new Date(booking.eventDate);
        const now = new Date();
        
        // Determine status
        let status = booking.status;
        if (status === 'confirmed' && eventDate < now) {
            status = 'completed';
        }

        return `
            <div class="history-item">
                <div class="history-date">
                    <span class="day">${eventDate.getDate()}</span>
                    <span class="month">${eventDate.toLocaleDateString('en-US', { month: 'short' })}</span>
                </div>
                <div class="history-info">
                    <h4>${booking.eventName}</h4>
                    <div class="history-meta">
                        <div><i class="fas fa-map-marker-alt"></i> ${booking.venue}, ${booking.city}</div>
                        <div><i class="fas fa-ticket-alt"></i> ${booking.quantity} ticket${booking.quantity > 1 ? 's' : ''}</div>
                        <div><i class="fas fa-calendar"></i> Booked on ${bookingDate.toLocaleDateString()}</div>
                    </div>
                </div>
                <div class="history-status ${status}">
                    ${status}
                </div>
                <div class="history-amount">
                    $${booking.totalAmount.toFixed(2)}
                </div>
            </div>
        `;
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});