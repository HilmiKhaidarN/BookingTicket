// Calendar Manager
class CalendarManager {
    constructor() {
        this.currentDate = new Date();
        this.events = [];
        this.userBookings = [];
        this.wishlistEvents = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadCalendarData();
    }

    setupEventListeners() {
        // Calendar navigation
        document.getElementById('prevMonth')?.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.renderCalendar();
        });

        document.getElementById('nextMonth')?.addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.renderCalendar();
        });

        document.getElementById('todayBtn')?.addEventListener('click', () => {
            this.currentDate = new Date();
            this.renderCalendar();
        });

        // Calendar day clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('.calendar-day')) {
                this.handleDayClick(e.target.closest('.calendar-day'));
            }
        });

        // Event clicks in calendar
        document.addEventListener('click', (e) => {
            if (e.target.closest('.day-event')) {
                e.stopPropagation();
                this.handleEventClick(e.target.closest('.day-event'));
            }
        });
    }

    loadCalendarData() {
        // Load events from events manager
        if (window.eventsManager?.events) {
            this.events = window.eventsManager.events;
        } else {
            this.events = window.app.getMockEvents();
        }

        // Load user bookings
        if (window.app.user && window.bookingManager) {
            this.userBookings = window.bookingManager.getUserBookings(window.app.user.id);
        }

        // Load wishlist events
        if (window.favoritesManager) {
            this.wishlistEvents = window.favoritesManager.getFavorites();
        }

        this.renderCalendar();
        this.renderUpcomingEvents();
    }

    renderCalendar() {
        this.updateMonthHeader();
        this.renderCalendarGrid();
    }

    updateMonthHeader() {
        const monthHeader = document.getElementById('currentMonth');
        if (monthHeader) {
            const monthNames = [
                'January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'
            ];
            monthHeader.textContent = `${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
        }
    }

    renderCalendarGrid() {
        const container = document.getElementById('calendarGrid');
        if (!container) return;

        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        // Get first day of month and number of days
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        // Get previous month's last days
        const prevMonth = new Date(year, month, 0);
        const daysInPrevMonth = prevMonth.getDate();

        let html = '';

        // Calendar headers
        const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayHeaders.forEach(day => {
            html += `<div class="calendar-header">${day}</div>`;
        });

        // Previous month's trailing days
        for (let i = startingDayOfWeek - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            const date = new Date(year, month - 1, day);
            html += this.createCalendarDay(date, true);
        }

        // Current month's days
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            html += this.createCalendarDay(date, false);
        }

        // Next month's leading days
        const totalCells = container.children.length > 0 ? 42 : 49; // 6 or 7 weeks
        const cellsUsed = 7 + startingDayOfWeek + daysInMonth; // headers + prev days + current days
        const remainingCells = totalCells - cellsUsed;

        for (let day = 1; day <= remainingCells; day++) {
            const date = new Date(year, month + 1, day);
            html += this.createCalendarDay(date, true);
        }

        container.innerHTML = html;
    }

    createCalendarDay(date, isOtherMonth) {
        const today = new Date();
        const isToday = this.isSameDay(date, today);
        const dayEvents = this.getEventsForDate(date);
        
        let classes = 'calendar-day';
        if (isOtherMonth) classes += ' other-month';
        if (isToday) classes += ' today';

        let eventsHtml = '';
        dayEvents.slice(0, 3).forEach(event => { // Show max 3 events per day
            const eventType = this.getEventType(event);
            eventsHtml += `
                <div class="day-event ${eventType}" data-event-id="${event.id}">
                    ${event.name.length > 15 ? event.name.substring(0, 15) + '...' : event.name}
                </div>
            `;
        });

        if (dayEvents.length > 3) {
            eventsHtml += `<div class="day-event more">+${dayEvents.length - 3} more</div>`;
        }

        return `
            <div class="${classes}" data-date="${date.toISOString().split('T')[0]}">
                <div class="day-number">${date.getDate()}</div>
                <div class="day-events">${eventsHtml}</div>
            </div>
        `;
    }

    getEventsForDate(date) {
        const dateString = date.toISOString().split('T')[0];
        return this.events.filter(event => event.date === dateString);
    }

    getEventType(event) {
        // Check if user has booked this event
        const isBooked = this.userBookings.some(booking => 
            booking.eventId === event.id && booking.status === 'confirmed'
        );
        
        if (isBooked) return 'booked';

        // Check if event is in wishlist
        const isWishlisted = this.wishlistEvents.some(fav => fav.id === event.id);
        if (isWishlisted) return 'wishlist';

        return 'available';
    }

    handleDayClick(dayElement) {
        const date = dayElement.dataset.date;
        const events = this.getEventsForDate(new Date(date));
        
        if (events.length > 0) {
            this.showDayEventsModal(date, events);
        }
    }

    handleEventClick(eventElement) {
        const eventId = eventElement.dataset.eventId;
        const event = this.events.find(e => e.id === eventId);
        
        if (event) {
            window.app.showEventDetail(event);
        }
    }

    showDayEventsModal(date, events) {
        const formattedDate = new Date(date).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        const modalContent = `
            <div class="day-events-modal">
                <h3>Events on ${formattedDate}</h3>
                <div class="events-list">
                    ${events.map(event => `
                        <div class="event-item" onclick="window.app.showEventDetail(${JSON.stringify(event).replace(/"/g, '&quot;')})">
                            <div class="event-time">${event.time}</div>
                            <div class="event-details">
                                <h4>${event.name}</h4>
                                <p>${event.venue}, ${event.city}</p>
                                <span class="event-price">${event.priceRange}</span>
                            </div>
                            <div class="event-type ${this.getEventType(event)}">
                                ${this.getEventTypeLabel(event)}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        // Create and show modal
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Day Events</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    ${modalContent}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    getEventTypeLabel(event) {
        const type = this.getEventType(event);
        switch (type) {
            case 'booked': return 'Booked';
            case 'wishlist': return 'Wishlist';
            default: return 'Available';
        }
    }

    renderUpcomingEvents() {
        const container = document.getElementById('upcomingEventsList');
        if (!container) return;

        const today = new Date();
        const upcomingEvents = this.events
            .filter(event => new Date(event.date) >= today)
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 5);

        if (upcomingEvents.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>No upcoming events</p>
                </div>
            `;
            return;
        }

        container.innerHTML = upcomingEvents.map(event => {
            const eventDate = new Date(event.date);
            const dayOfMonth = eventDate.getDate();
            const month = eventDate.toLocaleDateString('en-US', { month: 'short' });
            
            return `
                <div class="upcoming-event" onclick="window.app.showEventDetail(${JSON.stringify(event).replace(/"/g, '&quot;')})">
                    <div class="event-date-badge">
                        <div>${dayOfMonth}</div>
                        <div>${month}</div>
                    </div>
                    <div class="event-info">
                        <h4>${event.name}</h4>
                        <p>${event.venue}, ${event.city}</p>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Calendar integration methods
    addToGoogleCalendar(event) {
        const startDate = new Date(`${event.date}T${event.time}`);
        const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000); // 2 hours duration
        
        const googleUrl = new URL('https://calendar.google.com/calendar/render');
        googleUrl.searchParams.set('action', 'TEMPLATE');
        googleUrl.searchParams.set('text', event.name);
        googleUrl.searchParams.set('dates', 
            `${this.formatDateForGoogle(startDate)}/${this.formatDateForGoogle(endDate)}`
        );
        googleUrl.searchParams.set('details', event.description);
        googleUrl.searchParams.set('location', `${event.venue}, ${event.city}`);
        
        window.open(googleUrl.toString(), '_blank');
    }

    addToOutlookCalendar(event) {
        const startDate = new Date(`${event.date}T${event.time}`);
        const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000);
        
        const outlookUrl = new URL('https://outlook.live.com/calendar/0/deeplink/compose');
        outlookUrl.searchParams.set('subject', event.name);
        outlookUrl.searchParams.set('startdt', startDate.toISOString());
        outlookUrl.searchParams.set('enddt', endDate.toISOString());
        outlookUrl.searchParams.set('body', event.description);
        outlookUrl.searchParams.set('location', `${event.venue}, ${event.city}`);
        
        window.open(outlookUrl.toString(), '_blank');
    }

    formatDateForGoogle(date) {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    }

    // Utility methods
    isSameDay(date1, date2) {
        return date1.getDate() === date2.getDate() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getFullYear() === date2.getFullYear();
    }

    // Event reminders
    setEventReminder(eventId, reminderTime) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        const eventDateTime = new Date(`${event.date}T${event.time}`);
        const reminderDateTime = new Date(eventDateTime.getTime() - reminderTime);
        
        if (reminderDateTime > new Date()) {
            // Store reminder
            const reminders = this.getStoredReminders();
            reminders.push({
                id: window.app.generateId(),
                eventId: eventId,
                eventName: event.name,
                reminderTime: reminderDateTime.toISOString(),
                created: new Date().toISOString()
            });
            
            localStorage.setItem('bookingTicketReminders', JSON.stringify(reminders));
            
            // Set browser notification (if supported)
            if ('Notification' in window && Notification.permission === 'granted') {
                setTimeout(() => {
                    new Notification(`Event Reminder: ${event.name}`, {
                        body: `Starting at ${event.time} at ${event.venue}`,
                        icon: '/favicon.ico'
                    });
                }, reminderDateTime.getTime() - Date.now());
            }
        }
    }

    getStoredReminders() {
        try {
            const reminders = localStorage.getItem('bookingTicketReminders');
            return reminders ? JSON.parse(reminders) : [];
        } catch (error) {
            console.error('Error loading reminders:', error);
            return [];
        }
    }

    // Calendar analytics
    getCalendarAnalytics() {
        const analytics = {
            totalEvents: this.events.length,
            bookedEvents: this.userBookings.filter(b => b.status === 'confirmed').length,
            wishlistEvents: this.wishlistEvents.length,
            monthlyDistribution: {},
            categoryDistribution: {}
        };

        // Monthly distribution
        this.events.forEach(event => {
            const month = new Date(event.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            analytics.monthlyDistribution[month] = (analytics.monthlyDistribution[month] || 0) + 1;
        });

        // Category distribution
        this.events.forEach(event => {
            analytics.categoryDistribution[event.category] = (analytics.categoryDistribution[event.category] || 0) + 1;
        });

        return analytics;
    }

    // Refresh calendar data
    refresh() {
        this.loadCalendarData();
    }
}

// Initialize calendar manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.calendarManager = new CalendarManager();
});