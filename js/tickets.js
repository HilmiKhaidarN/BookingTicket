// Tickets Manager
class TicketsManager {
    constructor() {
        this.userTickets = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Ticket card clicks
        document.addEventListener('click', (e) => {
            const ticketCard = e.target.closest('.ticket-card');
            if (ticketCard) {
                const bookingId = ticketCard.dataset.bookingId;
                this.showTicketDetail(bookingId);
            }
        });
    }

    loadTickets() {
        if (!window.app.user) {
            return;
        }

        const container = document.getElementById('ticketsContainer');
        const empty = document.getElementById('ticketsEmpty');

        if (!container) return;

        this.userTickets = window.bookingManager.getUserBookings(window.app.user.id);

        if (this.userTickets.length === 0) {
            container.style.display = 'none';
            empty.style.display = 'block';
            return;
        }

        container.style.display = 'block';
        empty.style.display = 'none';

        container.innerHTML = this.userTickets.map(ticket => 
            this.createTicketCard(ticket)
        ).join('');
    }

    createTicketCard(ticket) {
        const statusClass = ticket.status === 'confirmed' ? 'text-success' : 
                           ticket.status === 'cancelled' ? 'text-error' : '';
        
        const statusIcon = ticket.status === 'confirmed' ? 'fas fa-check-circle' : 
                          ticket.status === 'cancelled' ? 'fas fa-times-circle' : 
                          'fas fa-clock';

        return `
            <div class="ticket-card" data-booking-id="${ticket.id}">
                <div class="ticket-qr">
                    <i class="fas fa-barcode" style="font-size: 2.5rem; color: white;"></i>
                </div>
                <div class="ticket-info">
                    <h3>${ticket.eventName}</h3>
                    <div class="ticket-meta">
                        <div class="ticket-meta-item">
                            <i class="fas fa-calendar"></i>
                            <span>${window.app.formatDate(ticket.eventDate)} at ${ticket.eventTime}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${ticket.venue}, ${ticket.city}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <i class="fas fa-ticket-alt"></i>
                            <span>${ticket.quantity} ticket${ticket.quantity > 1 ? 's' : ''}</span>
                        </div>
                        <div class="ticket-meta-item">
                            <i class="${statusIcon}"></i>
                            <span class="${statusClass}">${ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}</span>
                        </div>
                    </div>
                </div>
                <div class="ticket-actions">
                    <button class="btn btn-outline btn-sm" onclick="ticketsManager.showTicketDetail('${ticket.id}')">
                        <i class="fas fa-eye"></i>
                        View
                    </button>
                </div>
            </div>
        `;
    }

    showTicketDetail(bookingId) {
        const ticket = window.bookingManager.getBookingById(bookingId);
        if (!ticket) {
            window.app.showToast('Ticket not found', 'error');
            return;
        }

        this.renderTicketModal(ticket);
        window.app.showModal('ticketModal');
    }

    async renderTicketModal(ticket) {
        const modalBody = document.getElementById('ticketModalBody');
        if (!modalBody) return;

        // Create QR code data string
        const qrDataString = JSON.stringify(ticket.qrData);

        modalBody.innerHTML = `
            <div class="ticket-detail">
                <div class="ticket-barcode-large" id="ticketBarcodeCode">
                    <!-- Barcode will be generated here -->
                </div>
                
                <div class="ticket-detail-info">
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Event:</span>
                        <span class="ticket-detail-value">${ticket.eventName}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Date & Time:</span>
                        <span class="ticket-detail-value">${window.app.formatDate(ticket.eventDate)} at ${ticket.eventTime}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Venue:</span>
                        <span class="ticket-detail-value">${ticket.venue}, ${ticket.city}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Quantity:</span>
                        <span class="ticket-detail-value">${ticket.quantity} ticket${ticket.quantity > 1 ? 's' : ''}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Total Paid:</span>
                        <span class="ticket-detail-value">$${ticket.totalAmount.toFixed(2)}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Payment Method:</span>
                        <span class="ticket-detail-value">${ticket.paymentMethod || 'Card'}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Booking ID:</span>
                        <span class="ticket-detail-value">${ticket.id}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Barcode ID:</span>
                        <span class="ticket-detail-value">${ticket.barcodeData?.validationCode || 'N/A'}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Status:</span>
                        <span class="ticket-detail-value ${ticket.status === 'confirmed' ? 'text-success' : ticket.status === 'cancelled' ? 'text-error' : ''}">
                            ${ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                        </span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Booked On:</span>
                        <span class="ticket-detail-value">${new Date(ticket.bookingDate).toLocaleDateString()}</span>
                    </div>
                </div>

                <div class="ticket-actions mt-3">
                    <button class="btn btn-secondary" onclick="ticketsManager.downloadTicket('${ticket.id}')">
                        <i class="fas fa-download"></i>
                        Download
                    </button>
                    ${ticket.status === 'confirmed' ? `
                        <button class="btn btn-outline" onclick="ticketsManager.shareTicket('${ticket.id}')">
                            <i class="fas fa-share"></i>
                            Share
                        </button>
                        <button class="btn btn-primary" onclick="ticketsManager.printTicket('${ticket.id}')">
                            <i class="fas fa-print"></i>
                            Print
                        </button>
                    ` : ''}
                </div>
            </div>
        `;

        // Generate Barcode
        await this.generateBarcode(ticket.barcodeData?.validationCode || ticket.id, 'ticketBarcodeCode');
    }

    async generateBarcode(data, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        try {
            // Clear container
            container.innerHTML = '';

            // Create canvas for barcode
            const canvas = document.createElement('canvas');
            container.appendChild(canvas);

            // Generate barcode using JsBarcode
            JsBarcode(canvas, data, {
                format: "CODE128",
                width: 2,
                height: 100,
                displayValue: true,
                fontSize: 14,
                textMargin: 10,
                background: "#ffffff",
                lineColor: "#000000"
            });

        } catch (error) {
            console.error('Barcode generation error:', error);
            container.innerHTML = `
                <div style="width: 300px; height: 120px; background: #f0f0f0; display: flex; align-items: center; justify-content: center; border-radius: 8px; flex-direction: column;">
                    <i class="fas fa-barcode" style="font-size: 3rem; color: #666; margin-bottom: 10px;"></i>
                    <span style="color: #666; font-size: 0.9rem;">${data}</span>
                </div>
            `;
        }
    }

    downloadTicket(bookingId) {
        const ticket = window.bookingManager.getBookingById(bookingId);
        if (!ticket) {
            window.app.showToast('Ticket not found', 'error');
            return;
        }

        // Create downloadable content
        const ticketData = {
            eventName: ticket.eventName,
            date: ticket.eventDate,
            time: ticket.eventTime,
            venue: ticket.venue,
            city: ticket.city,
            quantity: ticket.quantity,
            bookingId: ticket.id,
            qrData: ticket.qrData
        };

        const dataStr = JSON.stringify(ticketData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `ticket-${ticket.eventName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}-${ticket.id}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        window.app.showToast('Ticket downloaded successfully', 'success');
    }

    shareTicket(bookingId) {
        const ticket = window.bookingManager.getBookingById(bookingId);
        if (!ticket) {
            window.app.showToast('Ticket not found', 'error');
            return;
        }

        const shareText = `🎫 I'm going to ${ticket.eventName}!\n📅 ${window.app.formatDate(ticket.eventDate)} at ${ticket.eventTime}\n📍 ${ticket.venue}, ${ticket.city}`;

        if (navigator.share) {
            navigator.share({
                title: `Ticket for ${ticket.eventName}`,
                text: shareText,
                url: window.location.href
            }).catch(error => {
                console.error('Share error:', error);
                this.fallbackShare(shareText);
            });
        } else {
            this.fallbackShare(shareText);
        }
    }

    printTicket(bookingId) {
        const ticket = window.bookingManager.getBookingById(bookingId);
        if (!ticket) {
            window.app.showToast('Ticket not found', 'error');
            return;
        }

        // Create print window
        const printWindow = window.open('', '_blank');
        const barcodeData = ticket.barcodeData?.validationCode || ticket.id;
        
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Ticket - ${ticket.eventName}</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        margin: 0;
                        padding: 20px;
                        background: white;
                        color: black;
                    }
                    .ticket {
                        max-width: 600px;
                        margin: 0 auto;
                        border: 2px solid #333;
                        border-radius: 10px;
                        padding: 30px;
                        background: white;
                    }
                    .ticket-header {
                        text-align: center;
                        border-bottom: 2px dashed #333;
                        padding-bottom: 20px;
                        margin-bottom: 20px;
                    }
                    .ticket-title {
                        font-size: 24px;
                        font-weight: bold;
                        margin-bottom: 10px;
                    }
                    .ticket-subtitle {
                        font-size: 16px;
                        color: #666;
                    }
                    .ticket-body {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 20px;
                        margin-bottom: 30px;
                    }
                    .ticket-info {
                        display: flex;
                        flex-direction: column;
                        gap: 10px;
                    }
                    .info-item {
                        display: flex;
                        justify-content: space-between;
                        padding: 5px 0;
                        border-bottom: 1px solid #eee;
                    }
                    .info-label {
                        font-weight: bold;
                        color: #333;
                    }
                    .info-value {
                        color: #666;
                    }
                    .ticket-barcode {
                        text-align: center;
                        padding: 20px;
                        border: 1px solid #ddd;
                        border-radius: 5px;
                        background: #f9f9f9;
                    }
                    .barcode-canvas {
                        margin: 10px 0;
                    }
                    .ticket-footer {
                        text-align: center;
                        font-size: 12px;
                        color: #999;
                        margin-top: 20px;
                        padding-top: 20px;
                        border-top: 1px solid #eee;
                    }
                    @media print {
                        body { margin: 0; padding: 10px; }
                        .ticket { border: 2px solid #000; }
                    }
                </style>
                <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
            </head>
            <body>
                <div class="ticket">
                    <div class="ticket-header">
                        <div style="display: flex; align-items: center; justify-content: center; gap: 1rem; margin-bottom: 1rem;">
                            <svg width="50" height="50" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="25" cy="25" r="23" fill="#6366f1" stroke="#333" stroke-width="2"/>
                                <path d="M15 18h20c1.2 0 2.2 1 2.2 2.2v9.6c0 1.2-1 2.2-2.2 2.2H15c-1.2 0-2.2-1-2.2-2.2v-9.6c0-1.2 1-2.2 2.2-2.2z" fill="white" opacity="0.9"/>
                                <circle cx="20" cy="25" r="1.5" fill="#6366f1"/>
                                <circle cx="25" cy="25" r="1.5" fill="#6366f1"/>
                                <circle cx="30" cy="25" r="1.5" fill="#6366f1"/>
                                <path d="M25 10l-2.5 7.5h3l-1 5 2.5-7.5h-3l1-5z" fill="white" opacity="0.8"/>
                            </svg>
                            <div>
                                <div class="ticket-title">${ticket.eventName}</div>
                                <div class="ticket-subtitle">BookingTicket - Premium Event Experience</div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="ticket-body">
                        <div class="ticket-info">
                            <div class="info-item">
                                <span class="info-label">Date:</span>
                                <span class="info-value">${window.app.formatDate(ticket.eventDate)}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Time:</span>
                                <span class="info-value">${ticket.eventTime}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Venue:</span>
                                <span class="info-value">${ticket.venue}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">City:</span>
                                <span class="info-value">${ticket.city}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Quantity:</span>
                                <span class="info-value">${ticket.quantity} ticket${ticket.quantity > 1 ? 's' : ''}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Total:</span>
                                <span class="info-value">$${ticket.totalAmount.toFixed(2)}</span>
                            </div>
                        </div>
                        
                        <div class="ticket-barcode">
                            <div><strong>Scan at Entry</strong></div>
                            <canvas id="barcodeCanvas" class="barcode-canvas"></canvas>
                            <div style="font-size: 10px; margin-top: 5px;">${barcodeData}</div>
                        </div>
                    </div>
                    
                    <div class="ticket-footer">
                        <p><strong>Booking ID:</strong> ${ticket.id}</p>
                        <p>Present this ticket at the venue entrance. Keep this ticket safe and do not share with others.</p>
                        <p>For support, contact BookingTicket customer service.</p>
                    </div>
                </div>
                
                <script>
                    window.onload = function() {
                        JsBarcode("#barcodeCanvas", "${barcodeData}", {
                            format: "CODE128",
                            width: 2,
                            height: 60,
                            displayValue: false,
                            background: "#ffffff",
                            lineColor: "#000000"
                        });
                        
                        setTimeout(function() {
                            window.print();
                        }, 1000);
                    };
                </script>
            </body>
            </html>
        `);
        
        printWindow.document.close();
    }

    fallbackShare(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                window.app.showToast('Ticket details copied to clipboard', 'success');
            }).catch(() => {
                this.showShareModal(text);
            });
        } else {
            this.showShareModal(text);
        }
    }

    showShareModal(text) {
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Share Ticket</h3>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <p>Copy the text below to share your ticket:</p>
                    <textarea readonly style="width: 100%; height: 100px; margin: 1rem 0; padding: 0.5rem; border: 1px solid var(--border-color); border-radius: var(--border-radius); background: var(--surface-color); color: var(--text-primary);">${text}</textarea>
                    <button class="btn btn-primary" onclick="navigator.clipboard.writeText('${text.replace(/'/g, "\\'")}').then(() => { window.app.showToast('Copied to clipboard', 'success'); this.closest('.modal').remove(); })">
                        <i class="fas fa-copy"></i>
                        Copy to Clipboard
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Filter tickets by status
    filterTickets(status) {
        const filteredTickets = status === 'all' ? 
            this.userTickets : 
            this.userTickets.filter(ticket => ticket.status === status);

        const container = document.getElementById('ticketsContainer');
        if (container) {
            container.innerHTML = filteredTickets.map(ticket => 
                this.createTicketCard(ticket)
            ).join('');
        }
    }

    // Get ticket statistics
    getTicketStats() {
        const stats = {
            total: this.userTickets.length,
            confirmed: this.userTickets.filter(t => t.status === 'confirmed').length,
            cancelled: this.userTickets.filter(t => t.status === 'cancelled').length,
            upcoming: this.userTickets.filter(t => {
                const eventDate = new Date(t.eventDate);
                return eventDate > new Date() && t.status === 'confirmed';
            }).length
        };
        return stats;
    }
}

// Initialize tickets manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.ticketsManager = new TicketsManager();
});