// Notifications Manager
class NotificationsManager {
    constructor() {
        this.notifications = [];
        this.init();
    }

    init() {
        this.loadNotifications();
        this.setupEventListeners();
        this.startPeriodicCheck();
    }

    setupEventListeners() {
        // Mark all read button
        document.getElementById('markAllReadBtn')?.addEventListener('click', () => {
            this.markAllAsRead();
        });

        // Clear all notifications button
        document.getElementById('clearNotificationsBtn')?.addEventListener('click', () => {
            this.clearAllNotifications();
        });

        // Individual notification actions
        document.addEventListener('click', (e) => {
            if (e.target.closest('.notification-mark-read')) {
                const notificationId = e.target.closest('.notification-mark-read').dataset.notificationId;
                this.markAsRead(notificationId);
            }
            
            if (e.target.closest('.notification-delete')) {
                const notificationId = e.target.closest('.notification-delete').dataset.notificationId;
                this.deleteNotification(notificationId);
            }
        });
    }

    loadNotifications() {
        if (!window.authManager?.isAuthenticated()) {
            return;
        }

        const container = document.getElementById('notificationsContainer');
        const empty = document.getElementById('notificationsEmpty');
        const badge = document.getElementById('notificationBadge');

        if (!container) return;

        this.notifications = this.getStoredNotifications();

        // Update badge
        const unreadCount = this.notifications.filter(n => !n.read).length;
        if (badge) {
            if (unreadCount > 0) {
                badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
                badge.style.display = 'inline-block';
            } else {
                badge.style.display = 'none';
            }
        }

        if (this.notifications.length === 0) {
            container.style.display = 'none';
            empty.style.display = 'block';
            return;
        }

        container.style.display = 'block';
        empty.style.display = 'none';

        // Sort by date (newest first)
        const sortedNotifications = this.notifications.sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        container.innerHTML = sortedNotifications.map(notification => 
            this.createNotificationItem(notification)
        ).join('');
    }

    createNotificationItem(notification) {
        const timeAgo = this.getTimeAgo(notification.createdAt);
        const iconMap = {
            booking: 'fas fa-ticket-alt',
            event: 'fas fa-calendar-star',
            reminder: 'fas fa-bell',
            promotion: 'fas fa-tag',
            system: 'fas fa-info-circle'
        };

        return `
            <div class="notification-item ${notification.read ? '' : 'unread'}">
                <div class="notification-icon">
                    <i class="${iconMap[notification.type] || 'fas fa-bell'}"></i>
                </div>
                <div class="notification-content">
                    <div class="notification-title">${notification.title}</div>
                    <div class="notification-message">${notification.message}</div>
                    <div class="notification-time">${timeAgo}</div>
                    ${notification.actionUrl ? `
                        <div class="notification-actions">
                            <a href="${notification.actionUrl}" class="btn btn-primary btn-sm">
                                ${notification.actionText || 'View'}
                            </a>
                        </div>
                    ` : ''}
                    <div class="notification-actions">
                        ${!notification.read ? `
                            <button class="btn btn-secondary btn-sm notification-mark-read" data-notification-id="${notification.id}">
                                <i class="fas fa-check"></i>
                                Mark Read
                            </button>
                        ` : ''}
                        <button class="btn btn-outline btn-sm notification-delete" data-notification-id="${notification.id}">
                            <i class="fas fa-trash"></i>
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    addNotification(notification) {
        const newNotification = {
            id: window.app.generateId(),
            userId: window.app.user?.id,
            title: notification.title,
            message: notification.message,
            type: notification.type || 'system',
            read: false,
            createdAt: new Date().toISOString(),
            actionUrl: notification.actionUrl || null,
            actionText: notification.actionText || null
        };

        this.notifications.unshift(newNotification);
        this.saveNotifications();
        
        // Update UI if on notifications page
        if (window.app.currentPage === 'notifications') {
            this.loadNotifications();
        } else {
            // Just update badge
            this.updateNotificationBadge();
        }

        return newNotification;
    }

    markAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            this.saveNotifications();
            this.loadNotifications();
        }
    }

    markAllAsRead() {
        this.notifications.forEach(notification => {
            notification.read = true;
        });
        this.saveNotifications();
        this.loadNotifications();
        window.app.showToast('All notifications marked as read', 'success');
    }

    deleteNotification(notificationId) {
        const index = this.notifications.findIndex(n => n.id === notificationId);
        if (index !== -1) {
            this.notifications.splice(index, 1);
            this.saveNotifications();
            this.loadNotifications();
            window.app.showToast('Notification deleted', 'success');
        }
    }

    clearAllNotifications() {
        if (!confirm('Are you sure you want to delete all notifications? This action cannot be undone.')) {
            return;
        }

        this.notifications = [];
        this.saveNotifications();
        this.loadNotifications();
        window.app.showToast('All notifications cleared', 'success');
    }

    updateNotificationBadge() {
        const badge = document.getElementById('notificationBadge');
        if (badge) {
            const unreadCount = this.notifications.filter(n => !n.read).length;
            if (unreadCount > 0) {
                badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
                badge.style.display = 'inline-block';
            } else {
                badge.style.display = 'none';
            }
        }
    }

    // Auto-generate notifications based on user actions
    createBookingNotification(booking) {
        this.addNotification({
            title: 'Booking Confirmed!',
            message: `Your booking for "${booking.eventName}" has been confirmed. Your tickets are ready!`,
            type: 'booking',
            actionUrl: '#',
            actionText: 'View Tickets'
        });
    }

    createEventReminderNotification(event) {
        this.addNotification({
            title: 'Event Reminder',
            message: `"${event.name}" is happening tomorrow at ${event.time}. Don't forget to bring your tickets!`,
            type: 'reminder',
            actionUrl: '#',
            actionText: 'View Event'
        });
    }

    createPromotionalNotification(title, message) {
        this.addNotification({
            title: title,
            message: message,
            type: 'promotion'
        });
    }

    // Periodic check for event reminders
    startPeriodicCheck() {
        // Check every hour for event reminders
        setInterval(() => {
            this.checkEventReminders();
        }, 60 * 60 * 1000);

        // Initial check
        setTimeout(() => {
            this.checkEventReminders();
        }, 5000);
    }

    checkEventReminders() {
        if (!window.authManager?.isAuthenticated()) return;

        const bookings = window.bookingManager?.getUserBookings(window.app.user.id) || [];
        const now = new Date();
        const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

        bookings.forEach(booking => {
            if (booking.status !== 'confirmed') return;

            const eventDate = new Date(booking.eventDate);
            
            // Check if event is tomorrow
            if (eventDate.toDateString() === tomorrow.toDateString()) {
                // Check if we haven't already sent a reminder
                const existingReminder = this.notifications.find(n => 
                    n.type === 'reminder' && 
                    n.message.includes(booking.eventName)
                );

                if (!existingReminder) {
                    this.createEventReminderNotification({
                        name: booking.eventName,
                        time: booking.eventTime
                    });
                }
            }
        });
    }

    getStoredNotifications() {
        try {
            const notifications = localStorage.getItem('bookingTicketNotifications');
            const allNotifications = notifications ? JSON.parse(notifications) : [];
            
            // Return only current user's notifications
            return window.app.user ? 
                allNotifications.filter(n => n.userId === window.app.user.id) : 
                [];
        } catch (error) {
            console.error('Error parsing stored notifications:', error);
            return [];
        }
    }

    saveNotifications() {
        try {
            // Get all notifications from storage
            const allNotifications = JSON.parse(localStorage.getItem('bookingTicketNotifications') || '[]');
            
            // Remove current user's notifications
            const otherUsersNotifications = allNotifications.filter(n => 
                n.userId !== window.app.user?.id
            );
            
            // Add current user's updated notifications
            const updatedNotifications = [...otherUsersNotifications, ...this.notifications];
            
            localStorage.setItem('bookingTicketNotifications', JSON.stringify(updatedNotifications));
        } catch (error) {
            console.error('Error saving notifications:', error);
        }
    }

    getTimeAgo(dateString) {
        const now = new Date();
        const date = new Date(dateString);
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) {
            return 'Just now';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else if (diffInSeconds < 604800) {
            const days = Math.floor(diffInSeconds / 86400);
            return `${days} day${days > 1 ? 's' : ''} ago`;
        } else {
            return date.toLocaleDateString();
        }
    }

    // Generate some sample notifications for demo
    generateSampleNotifications() {
        if (this.notifications.length > 0) return; // Don't generate if already have notifications

        const sampleNotifications = [
            {
                title: 'Welcome to BookingTicket!',
                message: 'Thank you for joining us. Start exploring amazing events and book your first ticket!',
                type: 'system'
            },
            {
                title: 'New Events Added',
                message: 'Check out the latest concerts and shows added to our platform this week.',
                type: 'event'
            },
            {
                title: 'Special Offer',
                message: 'Get 20% off your next booking with code SAVE20. Valid until end of month!',
                type: 'promotion'
            }
        ];

        sampleNotifications.forEach(notification => {
            this.addNotification(notification);
        });
    }
}

// Initialize notifications manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.notificationsManager = new NotificationsManager();
});