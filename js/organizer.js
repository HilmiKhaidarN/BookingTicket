// Organizer Dashboard Manager
class OrganizerManager {
    constructor() {
        this.organizerEvents = [];
        this.analytics = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadOrganizerData();
    }

    setupEventListeners() {
        // Create event button
        document.getElementById('createEventBtn')?.addEventListener('click', () => {
            this.showCreateEventModal();
        });

        // Event management actions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.action-btn')) {
                this.handleEventAction(e.target.closest('.action-btn'));
            }
        });

        // Create event form submission
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'createEventForm') {
                e.preventDefault();
                this.handleCreateEvent(e.target);
            }
        });
    }

    loadOrganizerData() {
        if (!window.app.user) return;

        try {
            const organizerData = localStorage.getItem(`organizer_${window.app.user.id}`);
            if (organizerData) {
                const data = JSON.parse(organizerData);
                this.organizerEvents = data.events || [];
            }
        } catch (error) {
            console.error('Error loading organizer data:', error);
            this.organizerEvents = [];
        }

        this.updateDashboard();
    }

    updateDashboard() {
        this.updateStats();
        this.renderEventsTable();
        this.renderAnalytics();
    }

    updateStats() {
        const totalEvents = this.organizerEvents.length;
        const totalTicketsSold = this.organizerEvents.reduce((sum, event) => 
            sum + (event.ticketsSold || 0), 0
        );
        const totalRevenue = this.organizerEvents.reduce((sum, event) => 
            sum + (event.revenue || 0), 0
        );
        const averageRating = this.calculateAverageRating();

        // Update stat displays
        document.getElementById('organizerEvents').textContent = totalEvents;
        document.getElementById('organizerTicketsSold').textContent = totalTicketsSold.toLocaleString();
        document.getElementById('organizerRevenue').textContent = `$${totalRevenue.toLocaleString()}`;
        document.getElementById('organizerRating').textContent = averageRating.toFixed(1);
    }

    calculateAverageRating() {
        if (!window.reviewsManager) return 0;

        const eventIds = this.organizerEvents.map(e => e.id);
        const reviews = window.reviewsManager.reviews.filter(r => 
            eventIds.includes(r.eventId)
        );

        if (reviews.length === 0) return 0;

        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        return totalRating / reviews.length;
    }

    renderEventsTable() {
        const container = document.getElementById('organizerEventsTable');
        if (!container) return;

        if (this.organizerEvents.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-plus"></i>
                    <h3>No events created yet</h3>
                    <p>Create your first event to get started!</p>
                    <button class="btn btn-primary" onclick="organizerManager.showCreateEventModal()">
                        <i class="fas fa-plus"></i>
                        Create Event
                    </button>
                </div>
            `;
            return;
        }

        const tableHtml = `
            <table class="table">
                <thead>
                    <tr>
                        <th>Event Name</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Tickets Sold</th>
                        <th>Revenue</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${this.organizerEvents.map(event => this.createEventRow(event)).join('')}
                </tbody>
            </table>
        `;

        container.innerHTML = tableHtml;
    }

    createEventRow(event) {
        const status = this.getEventStatus(event);
        const ticketsSold = event.ticketsSold || 0;
        const revenue = event.revenue || 0;

        return `
            <tr data-event-id="${event.id}">
                <td>
                    <div class="event-name">
                        <strong>${event.name}</strong>
                        <small>${event.venue}, ${event.city}</small>
                    </div>
                </td>
                <td>${window.app.formatDate(event.date)}</td>
                <td>
                    <span class="event-status ${status.toLowerCase()}">${status}</span>
                </td>
                <td>${ticketsSold.toLocaleString()}</td>
                <td>$${revenue.toLocaleString()}</td>
                <td>
                    <div class="event-actions">
                        <button class="action-btn" data-action="edit" data-event-id="${event.id}" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn" data-action="analytics" data-event-id="${event.id}" title="Analytics">
                            <i class="fas fa-chart-bar"></i>
                        </button>
                        <button class="action-btn" data-action="attendees" data-event-id="${event.id}" title="Attendees">
                            <i class="fas fa-users"></i>
                        </button>
                        <button class="action-btn" data-action="delete" data-event-id="${event.id}" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    getEventStatus(event) {
        const now = new Date();
        const eventDate = new Date(event.date);
        
        if (event.status === 'draft') return 'Draft';
        if (eventDate < now) return 'Ended';
        if (event.status === 'cancelled') return 'Cancelled';
        return 'Active';
    }

    showCreateEventModal() {
        const modalContent = `
            <form id="createEventForm" class="booking-form">
                <div class="form-group">
                    <label for="eventName">Event Name</label>
                    <input type="text" id="eventName" name="name" required placeholder="Enter event name">
                </div>
                
                <div class="form-group">
                    <label for="eventDescription">Description</label>
                    <textarea id="eventDescription" name="description" rows="4" required placeholder="Describe your event"></textarea>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="eventDate">Date</label>
                        <input type="date" id="eventDate" name="date" required>
                    </div>
                    <div class="form-group">
                        <label for="eventTime">Time</label>
                        <input type="time" id="eventTime" name="time" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="eventVenue">Venue</label>
                    <input type="text" id="eventVenue" name="venue" required placeholder="Event venue">
                </div>
                
                <div class="form-group">
                    <label for="eventCity">City</label>
                    <input type="text" id="eventCity" name="city" required placeholder="City">
                </div>
                
                <div class="form-group">
                    <label for="eventCategory">Category</label>
                    <select id="eventCategory" name="category" required>
                        <option value="">Select category</option>
                        <option value="music">Music & Concerts</option>
                        <option value="sports">Sports</option>
                        <option value="arts">Arts & Theater</option>
                        <option value="family">Family Events</option>
                        <option value="business">Business</option>
                        <option value="food">Food & Drink</option>
                        <option value="comedy">Comedy</option>
                    </select>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="ticketPrice">Ticket Price ($)</label>
                        <input type="number" id="ticketPrice" name="price" min="0" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label for="totalTickets">Total Tickets</label>
                        <input type="number" id="totalTickets" name="totalTickets" min="1" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="eventImage">Event Image URL (optional)</label>
                    <input type="url" id="eventImage" name="image" placeholder="https://example.com/image.jpg">
                </div>
                
                <div class="form-group">
                    <label for="eventTags">Tags (comma-separated)</label>
                    <input type="text" id="eventTags" name="tags" placeholder="indoor, family-friendly, premium">
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="window.app.hideModal('createEventModal')">
                        Cancel
                    </button>
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-plus"></i>
                        Create Event
                    </button>
                </div>
            </form>
        `;

        // Create modal
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.id = 'createEventModal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Create New Event</h3>
                    <button class="modal-close" onclick="window.app.hideModal('createEventModal')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${modalContent}
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Set minimum date to today
        const dateInput = document.getElementById('eventDate');
        if (dateInput) {
            dateInput.min = new Date().toISOString().split('T')[0];
        }
    }

    async handleCreateEvent(form) {
        const formData = new FormData(form);
        
        const eventData = {
            id: window.app.generateId(),
            organizerId: window.app.user.id,
            organizerName: window.app.user.name,
            name: formData.get('name'),
            description: formData.get('description'),
            date: formData.get('date'),
            time: formData.get('time'),
            venue: formData.get('venue'),
            city: formData.get('city'),
            category: formData.get('category'),
            price: parseFloat(formData.get('price')),
            totalTickets: parseInt(formData.get('totalTickets')),
            image: formData.get('image') || this.getDefaultImage(formData.get('category')),
            tags: formData.get('tags').split(',').map(tag => tag.trim()).filter(tag => tag),
            status: 'active',
            createdAt: new Date().toISOString(),
            ticketsSold: 0,
            revenue: 0,
            priceRange: `$${formData.get('price')}`
        };

        // Add to organizer events
        this.organizerEvents.push(eventData);
        this.saveOrganizerData();

        // Add to global events (for display in main events page)
        if (window.eventsManager) {
            window.eventsManager.events.push(eventData);
        }

        // Update dashboard
        this.updateDashboard();

        // Close modal
        document.getElementById('createEventModal')?.remove();

        window.app.showToast('Event created successfully!', 'success');

        // Award points for creating event
        if (window.loyaltyManager) {
            window.loyaltyManager.awardPoints(100, 'Event Creation');
        }
    }

    getDefaultImage(category) {
        const defaultImages = {
            music: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=300&fit=crop',
            sports: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=300&fit=crop',
            arts: 'https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=400&h=300&fit=crop',
            family: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=400&h=300&fit=crop',
            business: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=300&fit=crop',
            food: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop',
            comedy: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=300&fit=crop'
        };
        return defaultImages[category] || defaultImages.music;
    }

    handleEventAction(button) {
        const action = button.dataset.action;
        const eventId = button.dataset.eventId;
        const event = this.organizerEvents.find(e => e.id === eventId);

        if (!event) return;

        switch (action) {
            case 'edit':
                this.showEditEventModal(event);
                break;
            case 'analytics':
                this.showEventAnalytics(event);
                break;
            case 'attendees':
                this.showEventAttendees(event);
                break;
            case 'delete':
                this.deleteEvent(event);
                break;
        }
    }

    showEditEventModal(event) {
        // Similar to create modal but pre-filled with event data
        this.showCreateEventModal();
        
        // Pre-fill form after modal is created
        setTimeout(() => {
            document.getElementById('eventName').value = event.name;
            document.getElementById('eventDescription').value = event.description;
            document.getElementById('eventDate').value = event.date;
            document.getElementById('eventTime').value = event.time;
            document.getElementById('eventVenue').value = event.venue;
            document.getElementById('eventCity').value = event.city;
            document.getElementById('eventCategory').value = event.category;
            document.getElementById('ticketPrice').value = event.price;
            document.getElementById('totalTickets').value = event.totalTickets;
            document.getElementById('eventImage').value = event.image;
            document.getElementById('eventTags').value = event.tags.join(', ');

            // Change form submission to update instead of create
            const form = document.getElementById('createEventForm');
            form.onsubmit = (e) => {
                e.preventDefault();
                this.handleUpdateEvent(form, event.id);
            };

            // Update modal title and button
            document.querySelector('#createEventModal .modal-header h3').textContent = 'Edit Event';
            document.querySelector('#createEventModal button[type="submit"]').innerHTML = '<i class="fas fa-save"></i> Update Event';
        }, 100);
    }

    handleUpdateEvent(form, eventId) {
        const formData = new FormData(form);
        const eventIndex = this.organizerEvents.findIndex(e => e.id === eventId);
        
        if (eventIndex === -1) return;

        // Update event data
        const updatedEvent = {
            ...this.organizerEvents[eventIndex],
            name: formData.get('name'),
            description: formData.get('description'),
            date: formData.get('date'),
            time: formData.get('time'),
            venue: formData.get('venue'),
            city: formData.get('city'),
            category: formData.get('category'),
            price: parseFloat(formData.get('price')),
            totalTickets: parseInt(formData.get('totalTickets')),
            image: formData.get('image') || this.getDefaultImage(formData.get('category')),
            tags: formData.get('tags').split(',').map(tag => tag.trim()).filter(tag => tag),
            updatedAt: new Date().toISOString(),
            priceRange: `$${formData.get('price')}`
        };

        this.organizerEvents[eventIndex] = updatedEvent;
        this.saveOrganizerData();

        // Update in global events if exists
        if (window.eventsManager) {
            const globalIndex = window.eventsManager.events.findIndex(e => e.id === eventId);
            if (globalIndex !== -1) {
                window.eventsManager.events[globalIndex] = updatedEvent;
            }
        }

        this.updateDashboard();
        document.getElementById('createEventModal')?.remove();
        window.app.showToast('Event updated successfully!', 'success');
    }

    showEventAnalytics(event) {
        const bookings = this.getEventBookings(event.id);
        const reviews = this.getEventReviews(event.id);
        
        const analytics = {
            totalBookings: bookings.length,
            totalRevenue: bookings.reduce((sum, b) => sum + b.totalAmount, 0),
            averageRating: reviews.length > 0 ? 
                (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 
                'No reviews',
            conversionRate: event.totalTickets > 0 ? 
                ((event.ticketsSold / event.totalTickets) * 100).toFixed(1) + '%' : 
                '0%'
        };

        const modalContent = `
            <div class="event-analytics">
                <h3>${event.name} - Analytics</h3>
                
                <div class="analytics-stats">
                    <div class="stat-item">
                        <span class="stat-number">${analytics.totalBookings}</span>
                        <span class="stat-label">Total Bookings</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">$${analytics.totalRevenue.toLocaleString()}</span>
                        <span class="stat-label">Revenue</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${analytics.averageRating}</span>
                        <span class="stat-label">Avg Rating</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${analytics.conversionRate}</span>
                        <span class="stat-label">Conversion Rate</span>
                    </div>
                </div>
                
                <div class="analytics-charts">
                    <div class="chart-section">
                        <h4>Booking Timeline</h4>
                        <div class="chart-placeholder">
                            <p>Booking data visualization would appear here</p>
                        </div>
                    </div>
                    
                    <div class="chart-section">
                        <h4>Revenue Breakdown</h4>
                        <div class="revenue-breakdown">
                            <div class="breakdown-item">
                                <span>Ticket Sales:</span>
                                <span>$${(analytics.totalRevenue * 0.9).toFixed(2)}</span>
                            </div>
                            <div class="breakdown-item">
                                <span>Service Fees:</span>
                                <span>$${(analytics.totalRevenue * 0.1).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="recent-reviews">
                    <h4>Recent Reviews</h4>
                    ${reviews.length > 0 ? 
                        reviews.slice(0, 3).map(review => `
                            <div class="review-summary">
                                <div class="review-rating">
                                    ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
                                </div>
                                <div class="review-text">"${review.text.substring(0, 100)}..."</div>
                                <div class="review-author">- ${review.userName}</div>
                            </div>
                        `).join('') :
                        '<p>No reviews yet</p>'
                    }
                </div>
            </div>
        `;

        this.showModal('Event Analytics', modalContent);
    }

    showEventAttendees(event) {
        const bookings = this.getEventBookings(event.id);
        
        const modalContent = `
            <div class="event-attendees">
                <h3>${event.name} - Attendees</h3>
                <p>Total Attendees: ${bookings.reduce((sum, b) => sum + b.quantity, 0)}</p>
                
                <div class="attendees-list">
                    ${bookings.length > 0 ? 
                        bookings.map(booking => `
                            <div class="attendee-item">
                                <div class="attendee-info">
                                    <strong>${booking.userName || 'Unknown'}</strong>
                                    <span>${booking.quantity} ticket${booking.quantity > 1 ? 's' : ''}</span>
                                </div>
                                <div class="booking-details">
                                    <span>Booked: ${new Date(booking.bookingDate).toLocaleDateString()}</span>
                                    <span class="booking-status ${booking.status}">${booking.status}</span>
                                </div>
                            </div>
                        `).join('') :
                        '<p>No attendees yet</p>'
                    }
                </div>
                
                <div class="attendee-actions">
                    <button class="btn btn-secondary" onclick="organizerManager.exportAttendees('${event.id}')">
                        <i class="fas fa-download"></i>
                        Export List
                    </button>
                    <button class="btn btn-primary" onclick="organizerManager.sendMessage('${event.id}')">
                        <i class="fas fa-envelope"></i>
                        Send Message
                    </button>
                </div>
            </div>
        `;

        this.showModal('Event Attendees', modalContent);
    }

    deleteEvent(event) {
        if (!confirm(`Are you sure you want to delete "${event.name}"? This action cannot be undone.`)) {
            return;
        }

        // Remove from organizer events
        this.organizerEvents = this.organizerEvents.filter(e => e.id !== event.id);
        this.saveOrganizerData();

        // Remove from global events
        if (window.eventsManager) {
            window.eventsManager.events = window.eventsManager.events.filter(e => e.id !== event.id);
        }

        this.updateDashboard();
        window.app.showToast('Event deleted successfully', 'success');
    }

    getEventBookings(eventId) {
        if (!window.bookingManager) return [];
        
        const allBookings = window.bookingManager.getStoredBookings();
        return allBookings.filter(booking => booking.eventId === eventId);
    }

    getEventReviews(eventId) {
        if (!window.reviewsManager) return [];
        
        return window.reviewsManager.reviews.filter(review => review.eventId === eventId);
    }

    exportAttendees(eventId) {
        const bookings = this.getEventBookings(eventId);
        const event = this.organizerEvents.find(e => e.id === eventId);
        
        if (!event) return;

        const csvContent = [
            ['Name', 'Email', 'Tickets', 'Booking Date', 'Status', 'Total Amount'].join(','),
            ...bookings.map(booking => [
                booking.userName || 'Unknown',
                booking.userEmail || 'Unknown',
                booking.quantity,
                new Date(booking.bookingDate).toLocaleDateString(),
                booking.status,
                `$${booking.totalAmount.toFixed(2)}`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${event.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_attendees.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        window.app.showToast('Attendees list exported successfully', 'success');
    }

    sendMessage(eventId) {
        const event = this.organizerEvents.find(e => e.id === eventId);
        if (!event) return;

        const modalContent = `
            <form id="messageForm" class="booking-form">
                <div class="form-group">
                    <label for="messageSubject">Subject</label>
                    <input type="text" id="messageSubject" required placeholder="Message subject">
                </div>
                <div class="form-group">
                    <label for="messageContent">Message</label>
                    <textarea id="messageContent" rows="6" required placeholder="Your message to attendees"></textarea>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="document.getElementById('messageModal').remove()">
                        Cancel
                    </button>
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-paper-plane"></i>
                        Send Message
                    </button>
                </div>
            </form>
        `;

        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.id = 'messageModal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Send Message to Attendees</h3>
                    <button class="modal-close" onclick="this.remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${modalContent}
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Handle form submission
        document.getElementById('messageForm').onsubmit = (e) => {
            e.preventDefault();
            const subject = document.getElementById('messageSubject').value;
            const content = document.getElementById('messageContent').value;
            
            // Simulate sending message (in real app, this would send emails)
            const bookings = this.getEventBookings(eventId);
            
            // Create notifications for attendees
            if (window.notificationsManager) {
                bookings.forEach(booking => {
                    window.notificationsManager.createNotification({
                        type: 'organizer-message',
                        title: subject,
                        message: content,
                        eventId: eventId,
                        eventName: event.name,
                        userId: booking.userId
                    });
                });
            }

            modal.remove();
            window.app.showToast(`Message sent to ${bookings.length} attendees`, 'success');
        };
    }

    renderAnalytics() {
        const container = document.getElementById('salesChart');
        if (!container) return;

        // Simple placeholder for analytics chart
        const ctx = container.getContext('2d');
        ctx.fillStyle = '#6366f1';
        ctx.fillRect(0, 0, container.width, container.height);
        ctx.fillStyle = 'white';
        ctx.font = '16px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('Sales Analytics Chart', container.width / 2, container.height / 2);
        ctx.fillText('(Chart.js integration would go here)', container.width / 2, container.height / 2 + 25);
    }

    showModal(title, content) {
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    saveOrganizerData() {
        if (!window.app.user) return;

        const organizerData = {
            events: this.organizerEvents,
            lastUpdated: new Date().toISOString()
        };

        try {
            localStorage.setItem(`organizer_${window.app.user.id}`, JSON.stringify(organizerData));
        } catch (error) {
            console.error('Error saving organizer data:', error);
        }
    }

    // Update event stats when bookings are made
    updateEventStats(eventId, ticketsSold, revenue) {
        const event = this.organizerEvents.find(e => e.id === eventId);
        if (event) {
            event.ticketsSold = (event.ticketsSold || 0) + ticketsSold;
            event.revenue = (event.revenue || 0) + revenue;
            this.saveOrganizerData();
            this.updateDashboard();
        }
    }

    // Get organizer statistics
    getOrganizerStats() {
        return {
            totalEvents: this.organizerEvents.length,
            activeEvents: this.organizerEvents.filter(e => this.getEventStatus(e) === 'Active').length,
            totalTicketsSold: this.organizerEvents.reduce((sum, e) => sum + (e.ticketsSold || 0), 0),
            totalRevenue: this.organizerEvents.reduce((sum, e) => sum + (e.revenue || 0), 0),
            averageRating: this.calculateAverageRating()
        };
    }
}

// Initialize organizer manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.organizerManager = new OrganizerManager();
});