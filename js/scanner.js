// QR Scanner Manager
class ScannerManager {
    constructor() {
        this.scanner = null;
        this.isScanning = false;
        this.videoElement = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.videoElement = document.getElementById('qrVideo');
    }

    setupEventListeners() {
        // Start scan button
        const startBtn = document.getElementById('startScanBtn');
        startBtn?.addEventListener('click', () => {
            this.startScanning();
        });

        // Stop scan button
        const stopBtn = document.getElementById('stopScanBtn');
        stopBtn?.addEventListener('click', () => {
            this.stopScanning();
        });
    }

    async startScanning() {
        if (this.isScanning) return;

        try {
            // Check if QrScanner is available
            if (typeof QrScanner === 'undefined') {
                throw new Error('QR Scanner library not loaded');
            }

            // Request camera permission
            const hasCamera = await QrScanner.hasCamera();
            if (!hasCamera) {
                throw new Error('No camera found');
            }

            // Initialize scanner
            this.scanner = new QrScanner(
                this.videoElement,
                (result) => this.handleScanResult(result),
                {
                    onDecodeError: (error) => {
                        // Ignore decode errors during scanning
                        console.debug('Decode error:', error);
                    },
                    highlightScanRegion: true,
                    highlightCodeOutline: true,
                    preferredCamera: 'environment' // Use back camera if available
                }
            );

            await this.scanner.start();
            this.isScanning = true;
            this.updateScannerUI();

            window.app.showToast('Scanner started. Point camera at QR code.', 'info');

        } catch (error) {
            console.error('Scanner start error:', error);
            this.handleScannerError(error);
        }
    }

    stopScanning() {
        if (!this.isScanning || !this.scanner) return;

        this.scanner.stop();
        this.scanner.destroy();
        this.scanner = null;
        this.isScanning = false;
        this.updateScannerUI();

        // Hide scan result
        const scanResult = document.getElementById('scanResult');
        if (scanResult) {
            scanResult.style.display = 'none';
        }

        window.app.showToast('Scanner stopped', 'info');
    }

    updateScannerUI() {
        const startBtn = document.getElementById('startScanBtn');
        const stopBtn = document.getElementById('stopScanBtn');

        if (this.isScanning) {
            startBtn.style.display = 'none';
            stopBtn.style.display = 'inline-flex';
        } else {
            startBtn.style.display = 'inline-flex';
            stopBtn.style.display = 'none';
        }
    }

    handleScanResult(result) {
        try {
            // Parse scan result data
            let ticketData;
            try {
                ticketData = JSON.parse(result.data);
            } catch {
                // If not JSON, treat as barcode
                ticketData = result.data;
            }
            
            // Validate ticket
            const validationResult = this.validateTicket(ticketData);
            
            // Display result
            this.displayScanResult(validationResult, validationResult.ticketData || ticketData);
            
            // Stop scanning after successful scan
            this.stopScanning();

        } catch (error) {
            console.error('Scan result handling error:', error);
            
            // Display invalid result
            this.displayScanResult({
                isValid: false,
                message: 'Invalid scan result',
                details: 'The scanned code could not be processed.'
            }, null);
        }
    }

    validateTicket(barcodeData) {
        try {
            let ticketData;
            
            // Try to parse as JSON first (for QR codes)
            try {
                ticketData = JSON.parse(barcodeData);
            } catch {
                // If not JSON, treat as barcode validation code
                ticketData = { validationCode: barcodeData };
            }

            // Check required fields for QR codes
            if (ticketData.bookingId || ticketData.barcodeId) {
                return this.validateQRTicket(ticketData);
            } else {
                return this.validateBarcodeTicket(ticketData.validationCode || barcodeData);
            }

        } catch (error) {
            console.error('Ticket validation error:', error);
            return {
                isValid: false,
                message: 'Validation error',
                details: 'Unable to validate ticket due to system error.'
            };
        }
    }

    validateQRTicket(qrData) {
        // Original QR validation logic
        const requiredFields = ['bookingId', 'eventId', 'eventName', 'userEmail', 'quantity', 'timestamp'];
        const missingFields = requiredFields.filter(field => !qrData[field]);
        
        if (missingFields.length > 0) {
            return {
                isValid: false,
                message: 'Invalid ticket data',
                details: `Missing required fields: ${missingFields.join(', ')}`
            };
        }

        // Find booking in localStorage
        const bookings = window.bookingManager.getStoredBookings();
        const booking = bookings.find(b => 
            b.qrData?.bookingId === qrData.bookingId &&
            b.qrData?.eventId === qrData.eventId
        );

        if (!booking) {
            return {
                isValid: false,
                message: 'Ticket not found',
                details: 'This ticket is not in our system or may be fake.'
            };
        }

        return this.validateBookingStatus(booking, qrData);
    }

    validateBarcodeTicket(validationCode) {
        // Find booking by barcode validation code
        const bookings = window.bookingManager.getStoredBookings();
        const booking = bookings.find(b => 
            b.barcodeData?.validationCode === validationCode ||
            b.id === validationCode
        );

        if (!booking) {
            return {
                isValid: false,
                message: 'Ticket not found',
                details: 'This barcode is not in our system or may be invalid.'
            };
        }

        return this.validateBookingStatus(booking, booking.barcodeData);
    }

    validateBookingStatus(booking, ticketData) {
        // Check if ticket is cancelled
        if (booking.status === 'cancelled') {
            return {
                isValid: false,
                message: 'Ticket cancelled',
                details: 'This ticket has been cancelled and is no longer valid.'
            };
        }

        // Check if event date has passed (for demo, allow past events)
        const eventDate = new Date(ticketData?.date || booking.eventDate);
        const now = new Date();
        
        // Validate timestamp (prevent very old or future tickets)
        const ticketAge = now.getTime() - (ticketData?.timestamp || new Date(booking.bookingDate).getTime());
        const maxAge = 365 * 24 * 60 * 60 * 1000; // 1 year
        
        if (ticketAge > maxAge || ticketAge < 0) {
            return {
                isValid: false,
                message: 'Ticket expired or invalid',
                details: 'This ticket timestamp is invalid.'
            };
        }

        // Ticket is valid
        return {
            isValid: true,
            message: 'Valid ticket',
            details: 'This ticket is authentic and valid for entry.',
            booking: booking,
            ticketData: ticketData || booking.barcodeData
        };
    }

    displayScanResult(validationResult, ticketData) {
        const scanResult = document.getElementById('scanResult');
        if (!scanResult) return;

        const statusClass = validationResult.isValid ? 'valid' : 'invalid';
        const statusIcon = validationResult.isValid ? 'fas fa-check-circle' : 'fas fa-times-circle';
        const statusColor = validationResult.isValid ? 'var(--success-color)' : 'var(--error-color)';

        let detailsHtml = '';
        
        if (validationResult.isValid && (ticketData || validationResult.booking)) {
            const data = ticketData || validationResult.booking;
            const booking = validationResult.booking;
            
            detailsHtml = `
                <div class="scan-details">
                    <h4>Ticket Details</h4>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Event:</span>
                        <span class="ticket-detail-value">${data.eventName || booking?.eventName}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Date:</span>
                        <span class="ticket-detail-value">${window.app.formatDate(data.date || booking?.eventDate)} at ${data.time || booking?.eventTime}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Venue:</span>
                        <span class="ticket-detail-value">${data.venue || booking?.venue}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Quantity:</span>
                        <span class="ticket-detail-value">${data.quantity || booking?.quantity} ticket${(data.quantity || booking?.quantity) > 1 ? 's' : ''}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Holder:</span>
                        <span class="ticket-detail-value">${data.userEmail || booking?.userEmail || 'N/A'}</span>
                    </div>
                    <div class="ticket-detail-item">
                        <span class="ticket-detail-label">Booking ID:</span>
                        <span class="ticket-detail-value">${data.bookingId || data.barcodeId || booking?.id}</span>
                    </div>
                    ${data.validationCode ? `
                        <div class="ticket-detail-item">
                            <span class="ticket-detail-label">Validation Code:</span>
                            <span class="ticket-detail-value">${data.validationCode}</span>
                        </div>
                    ` : ''}
                </div>
            `;
        }

        scanResult.className = `scan-result ${statusClass}`;
        scanResult.innerHTML = `
            <div class="scan-result-header">
                <i class="${statusIcon}" style="color: ${statusColor}; font-size: 2rem; margin-bottom: 1rem;"></i>
                <h3 style="color: ${statusColor};">${validationResult.message}</h3>
                <p>${validationResult.details}</p>
            </div>
            ${detailsHtml}
            <div class="scan-actions">
                <button class="btn btn-secondary" onclick="scannerManager.clearResult()">
                    <i class="fas fa-times"></i>
                    Clear Result
                </button>
                <button class="btn btn-primary" onclick="scannerManager.startScanning()">
                    <i class="fas fa-qrcode"></i>
                    Scan Another
                </button>
            </div>
        `;

        scanResult.style.display = 'block';

        // Play sound feedback
        this.playFeedbackSound(validationResult.isValid);
    }

    clearResult() {
        const scanResult = document.getElementById('scanResult');
        if (scanResult) {
            scanResult.style.display = 'none';
        }
    }

    playFeedbackSound(isValid) {
        try {
            // Create audio context for feedback
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            // Different tones for valid/invalid
            oscillator.frequency.setValueAtTime(isValid ? 800 : 400, audioContext.currentTime);
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (error) {
            // Audio feedback not critical, ignore errors
            console.debug('Audio feedback error:', error);
        }
    }

    handleScannerError(error) {
        let message = 'Scanner error occurred';
        
        if (error.name === 'NotAllowedError') {
            message = 'Camera permission denied. Please allow camera access and try again.';
        } else if (error.name === 'NotFoundError') {
            message = 'No camera found. Please ensure your device has a camera.';
        } else if (error.name === 'NotSupportedError') {
            message = 'Camera not supported in this browser.';
        } else if (error.message) {
            message = error.message;
        }

        window.app.showToast(message, 'error');

        // Show fallback options
        this.showFallbackOptions();
    }

    showFallbackOptions() {
        const scanResult = document.getElementById('scanResult');
        if (!scanResult) return;

        scanResult.className = 'scan-result';
        scanResult.innerHTML = `
            <div class="scan-result-header">
                <i class="fas fa-camera-slash" style="color: var(--text-muted); font-size: 2rem; margin-bottom: 1rem;"></i>
                <h3>Camera Not Available</h3>
                <p>Unable to access camera for QR code scanning.</p>
            </div>
            <div class="fallback-options">
                <h4>Alternative Options:</h4>
                <ul style="text-align: left; margin: 1rem 0;">
                    <li>Check camera permissions in browser settings</li>
                    <li>Try refreshing the page</li>
                    <li>Use a different browser or device</li>
                    <li>Manually verify ticket details</li>
                </ul>
            </div>
            <div class="scan-actions">
                <button class="btn btn-secondary" onclick="scannerManager.clearResult()">
                    <i class="fas fa-times"></i>
                    Close
                </button>
                <button class="btn btn-primary" onclick="location.reload()">
                    <i class="fas fa-refresh"></i>
                    Refresh Page
                </button>
            </div>
        `;

        scanResult.style.display = 'block';
    }

    // Manual ticket validation (for fallback)
    validateManualTicket(ticketData) {
        try {
            const qrData = JSON.parse(ticketData);
            const validationResult = this.validateTicket(qrData);
            this.displayScanResult(validationResult, qrData);
        } catch (error) {
            window.app.showToast('Invalid ticket data format', 'error');
        }
    }

    // Cleanup when leaving page
    cleanup() {
        if (this.isScanning) {
            this.stopScanning();
        }
    }
}

// Initialize scanner manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.scannerManager = new ScannerManager();
});

// Cleanup when page is unloaded
window.addEventListener('beforeunload', () => {
    if (window.scannerManager) {
        window.scannerManager.cleanup();
    }
});