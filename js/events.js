// Events Manager
class EventsManager {
    constructor() {
        this.events = [];
        this.filteredEvents = [];
        this.currentFilters = {
            keyword: '',
            category: '',
            location: '',
            date: ''
        };
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Search input
        const searchInput = document.getElementById('searchInput');
        searchInput?.addEventListener('input', (e) => {
            this.currentFilters.keyword = e.target.value;
            this.debounceFilter();
        });

        // Category filter
        const categoryFilter = document.getElementById('categoryFilter');
        categoryFilter?.addEventListener('change', (e) => {
            this.currentFilters.category = e.target.value;
            this.applyFilters();
        });

        // Location filter
        const locationFilter = document.getElementById('locationFilter');
        locationFilter?.addEventListener('change', (e) => {
            this.currentFilters.location = e.target.value;
            this.applyFilters();
        });

        // Date filter
        const dateFilter = document.getElementById('dateFilter');
        dateFilter?.addEventListener('change', (e) => {
            this.currentFilters.date = e.target.value;
            this.applyFilters();
        });
    }

    async loadEvents() {
        const container = document.getElementById('eventsGrid');
        const loading = document.getElementById('eventsLoading');
        const empty = document.getElementById('eventsEmpty');

        if (!container) return;

        // Show loading
        loading.style.display = 'grid';
        container.style.display = 'none';
        empty.style.display = 'none';

        try {
            this.events = await window.app.fetchEvents({ limit: 50 });
            this.filteredEvents = [...this.events];
            this.renderEvents();
        } catch (error) {
            console.error('Error loading events:', error);
            window.app.showToast('Failed to load events', 'error');
        } finally {
            loading.style.display = 'none';
        }
    }
    renderEvents() {
        const container = document.getElementById('eventsGrid');
        const empty = document.getElementById('eventsEmpty');

        if (!container) return;

        if (this.filteredEvents.length === 0) {
            container.style.display = 'none';
            empty.style.display = 'block';
            return;
        }

        container.style.display = 'grid';
        empty.style.display = 'none';

        container.innerHTML = this.filteredEvents.map(event => 
            window.app.createEventCard(event)
        ).join('');

        // Add click listeners
        container.querySelectorAll('.event-card').forEach((card, index) => {
            card.addEventListener('click', () => {
                window.app.showEventDetail(this.filteredEvents[index]);
            });
        });
    }

    applyFilters() {
        const { keyword, category, location, date } = this.currentFilters;

        this.filteredEvents = this.events.filter(event => {
            // Keyword filter
            if (keyword) {
                const searchText = keyword.toLowerCase();
                const matchesKeyword = 
                    event.name.toLowerCase().includes(searchText) ||
                    event.description.toLowerCase().includes(searchText) ||
                    event.venue.toLowerCase().includes(searchText) ||
                    event.city.toLowerCase().includes(searchText);
                
                if (!matchesKeyword) return false;
            }

            // Category filter
            if (category && event.category.toLowerCase() !== category.toLowerCase()) {
                return false;
            }

            // Location filter
            if (location && !event.city.toLowerCase().includes(location.toLowerCase())) {
                return false;
            }

            // Date filter
            if (date && event.date !== date) {
                return false;
            }

            return true;
        });

        this.renderEvents();
    }

    debounceFilter() {
        clearTimeout(this.filterTimeout);
        this.filterTimeout = setTimeout(() => {
            this.applyFilters();
        }, 300);
    }

    getEventById(eventId) {
        return this.events.find(event => event.id === eventId);
    }

    searchEvents(query) {
        this.currentFilters.keyword = query;
        document.getElementById('searchInput').value = query;
        this.applyFilters();
    }

    clearFilters() {
        this.currentFilters = {
            keyword: '',
            category: '',
            location: '',
            date: ''
        };

        // Reset form inputs
        document.getElementById('searchInput').value = '';
        document.getElementById('categoryFilter').value = '';
        document.getElementById('locationFilter').value = '';
        document.getElementById('dateFilter').value = '';

        this.filteredEvents = [...this.events];
        this.renderEvents();
    }
}

// Initialize events manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.eventsManager = new EventsManager();
});