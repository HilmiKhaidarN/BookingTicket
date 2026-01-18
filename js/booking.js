// Booking Manager
class BookingManager {
    constructor() {
        this.currentEvent = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Booking form submission
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'bookingForm') {
                e.preventDefault();
                this.handleBooking(e.target);
            }
        });

        // Ticket quantity change
        document.addEventListener('change', (e) => {
            if (e.target.id === 'ticketQuantity') {
                this.updateBookingSummary();
            }
        });
    }

    showBookingModal(eventId) {
        const event = window.eventsManager?.getEventById(eventId) || 
                     window.app.getMockEvents().find(e => e.id === eventId);
        
        if (!event) {
            window.app.showToast('Event not found', 'error');
            return;
        }

        this.currentEvent = event;
        this.renderBookingModal();
        window.app.showModal('bookingModal');
    }

    renderBookingModal() {
        const modalBody = document.getElementById('bookingModalBody');
        if (!modalBody || !this.currentEvent) return;

        const basePrice = this.extractBasePrice(this.currentEvent.priceRange);

        modalBody.innerHTML = `
            <form id="bookingForm" class="booking-form">
                <div class="event-summary">
                    <h4>${this.currentEvent.name}</h4>
                    <div class="event-meta">
                        <div class="event-meta-item">
                            <i class="fas fa-calendar"></i>
                            <span>${window.app.formatDate(this.currentEvent.date)} at ${this.currentEvent.time}</span>
                        </div>
                        <div class="event-meta-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${this.currentEvent.venue}, ${this.currentEvent.city}</span>
                        </div>
                    </div>
                </div>

                <div class="form-group">
                    <label for="ticketQuantity">Number of Tickets</label>
                    <select id="ticketQuantity" name="quantity" required>
                        <option value="1">1 Ticket</option>
                        <option value="2">2 Tickets</option>
                        <option value="3">3 Tickets</option>
                        <option value="4">4 Tickets</option>
                        <option value="5">5 Tickets</option>
                        <option value="6">6 Tickets</option>
                    </select>
                </div>

                <div class="booking-summary">
                    <h4>Booking Summary</h4>
                    <div class="booking-summary-item">
                        <span>Ticket Price:</span>
                        <span id="ticketPrice">$${basePrice}</span>
                    </div>
                    <div class="booking-summary-item">
                        <span>Quantity:</span>
                        <span id="ticketQuantityDisplay">1</span>
                    </div>
                    <div class="booking-summary-item">
                        <span>Service Fee:</span>
                        <span id="serviceFee">$${(basePrice * 0.1).toFixed(2)}</span>
                    </div>
                    <div class="booking-summary-total booking-summary-item">
                        <span>Total:</span>
                        <span id="totalPrice">$${(basePrice * 1.1).toFixed(2)}</span>
                    </div>
                </div>

                <div class="payment-methods">
                    <h4>Choose Payment Method</h4>
                    <div class="payment-options">
                        <label class="payment-option">
                            <input type="radio" name="paymentMethod" value="midtrans" checked>
                            <div class="payment-card">
                                <div class="payment-logo">
                                    <i class="fas fa-credit-card"></i>
                                </div>
                                <div class="payment-info">
                                    <span class="payment-name">Midtrans Payment</span>
                                    <small>Credit Card, Bank Transfer, E-Wallet</small>
                                </div>
                            </div>
                        </label>
                        <label class="payment-option">
                            <input type="radio" name="paymentMethod" value="xendit">
                            <div class="payment-card">
                                <div class="payment-logo">
                                    <i class="fas fa-wallet"></i>
                                </div>
                                <div class="payment-info">
                                    <span class="payment-name">Xendit Payment</span>
                                    <small>Virtual Account, E-Wallet, Retail</small>
                                </div>
                            </div>
                        </label>
                    </div>
                </div>

                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-credit-card"></i>
                    Proceed to Payment
                </button>
            </form>
        `;

        this.updateBookingSummary();
    }

    updateBookingSummary() {
        const quantity = parseInt(document.getElementById('ticketQuantity')?.value || 1);
        const basePrice = this.extractBasePrice(this.currentEvent?.priceRange || '$50');
        const serviceFee = basePrice * 0.1;
        const subtotal = basePrice * quantity;
        const totalServiceFee = serviceFee * quantity;
        const total = subtotal + totalServiceFee;

        // Update display
        document.getElementById('ticketQuantityDisplay').textContent = quantity;
        document.getElementById('serviceFee').textContent = `$${totalServiceFee.toFixed(2)}`;
        document.getElementById('totalPrice').textContent = `$${total.toFixed(2)}`;
    }

    async handleBooking(form) {
        if (!window.app.user) {
            window.app.showToast('Please login to book tickets', 'warning');
            window.app.hideModal('bookingModal');
            window.app.showPage('login');
            return;
        }

        const formData = new FormData(form);
        const quantity = parseInt(formData.get('quantity') || document.getElementById('ticketQuantity').value);
        const paymentMethod = formData.get('paymentMethod') || document.querySelector('input[name="paymentMethod"]:checked').value;
        const basePrice = this.extractBasePrice(this.currentEvent.priceRange);
        const serviceFee = basePrice * 0.1;
        const total = (basePrice + serviceFee) * quantity;

        try {
            // Create booking object
            const booking = {
                id: window.app.generateId(),
                userId: window.app.user.id,
                eventId: this.currentEvent.id,
                eventName: this.currentEvent.name,
                eventDate: this.currentEvent.date,
                eventTime: this.currentEvent.time,
                venue: this.currentEvent.venue,
                city: this.currentEvent.city,
                quantity: quantity,
                pricePerTicket: basePrice,
                serviceFee: serviceFee,
                totalAmount: total,
                bookingDate: new Date().toISOString(),
                status: 'pending',
                paymentMethod: paymentMethod,
                barcodeData: this.generateBarcodeData()
            };

            // Show payment loading
            const loadingModal = window.paymentManager.showPaymentLoading(paymentMethod);

            // Process payment
            const paymentResult = await window.paymentManager.processPayment(booking, paymentMethod);
            
            // Hide loading modal
            window.paymentManager.hidePaymentLoading(loadingModal);

            // Handle successful payment
            const receipt = window.paymentManager.onPaymentSuccess(booking, paymentResult);

            // Save booking
            this.saveBooking(booking);

            // Award loyalty points and check achievements
            if (window.loyaltyManager) {
                window.loyaltyManager.onBookingComplete(booking);
            }

            // Update organizer stats if this is an organizer's event
            if (window.organizerManager) {
                window.organizerManager.updateEventStats(booking.eventId, booking.quantity, booking.totalAmount);
            }

            // Show success
            window.app.showToast('Payment successful! Your tickets are confirmed.', 'success');
            window.app.hideModal('bookingModal');
            
            // Create notification
            if (window.notificationsManager) {
                window.notificationsManager.createBookingNotification(booking);
            }
            
            window.app.showPage('tickets');

        } catch (error) {
            console.error('Booking error:', error);
            window.paymentManager.onPaymentFailure(error);
        }
    }

    generateBarcodeData() {
        return {
            barcodeId: window.app.generateId(),
            eventId: this.currentEvent.id,
            eventName: this.currentEvent.name,
            userEmail: window.app.user.email,
            quantity: parseInt(document.getElementById('ticketQuantity')?.value || 1),
            timestamp: Date.now(),
            venue: this.currentEvent.venue,
            date: this.currentEvent.date,
            time: this.currentEvent.time,
            ticketType: 'STANDARD',
            seatSection: 'GENERAL',
            validationCode: this.generateValidationCode()
        };
    }

    generateValidationCode() {
        // Generate a unique validation code for barcode
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 12; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }

    saveBooking(booking) {
        const bookings = this.getStoredBookings();
        bookings.push(booking);
        localStorage.setItem('bookingTicketBookings', JSON.stringify(bookings));
    }

    getStoredBookings() {
        try {
            const bookings = localStorage.getItem('bookingTicketBookings');
            return bookings ? JSON.parse(bookings) : [];
        } catch (error) {
            console.error('Error parsing stored bookings:', error);
            return [];
        }
    }

    getUserBookings(userId) {
        const bookings = this.getStoredBookings();
        return bookings.filter(booking => booking.userId === userId);
    }

    getBookingById(bookingId) {
        const bookings = this.getStoredBookings();
        return bookings.find(booking => booking.id === bookingId);
    }

    extractBasePrice(priceRange) {
        // Extract base price from price range string like "$50 - $150"
        const match = priceRange.match(/\$(\d+)/);
        return match ? parseInt(match[1]) : 50;
    }

    async simulatePayment() {
        // Simulate payment processing delay
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // 95% success rate for demo
                if (Math.random() > 0.05) {
                    resolve();
                } else {
                    reject(new Error('Payment failed'));
                }
            }, 1500);
        });
    }

    // Cancel booking (for future use)
    async cancelBooking(bookingId) {
        try {
            const bookings = this.getStoredBookings();
            const bookingIndex = bookings.findIndex(b => b.id === bookingId);

            if (bookingIndex === -1) {
                throw new Error('Booking not found');
            }

            const booking = bookings[bookingIndex];
            
            // Check if cancellation is allowed (e.g., not too close to event date)
            const eventDate = new Date(booking.eventDate);
            const now = new Date();
            const hoursUntilEvent = (eventDate - now) / (1000 * 60 * 60);

            if (hoursUntilEvent < 24) {
                throw new Error('Cannot cancel booking less than 24 hours before event');
            }

            // Update booking status
            booking.status = 'cancelled';
            booking.cancelledAt = new Date().toISOString();
            
            localStorage.setItem('bookingTicketBookings', JSON.stringify(bookings));
            
            window.app.showToast('Booking cancelled successfully', 'success');
            
            // Refresh tickets page if currently viewing
            if (window.app.currentPage === 'tickets') {
                window.ticketsManager.loadTickets();
            }

        } catch (error) {
            console.error('Cancellation error:', error);
            window.app.showToast(error.message || 'Failed to cancel booking', 'error');
        }
    }
}

// Initialize booking manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.bookingManager = new BookingManager();
});