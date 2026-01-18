// Payment Gateway Manager
class PaymentManager {
    constructor() {
        this.midtransClientKey = 'SB-Mid-client-YOUR_CLIENT_KEY'; // Replace with your Midtrans client key
        this.xenditPublicKey = 'xnd_public_development_YOUR_PUBLIC_KEY'; // Replace with your Xendit public key
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Payment method selection
        document.addEventListener('change', (e) => {
            if (e.target.name === 'paymentMethod') {
                this.updatePaymentMethod(e.target.value);
            }
        });
    }

    updatePaymentMethod(method) {
        const paymentCards = document.querySelectorAll('.payment-card');
        paymentCards.forEach(card => {
            card.classList.remove('selected');
        });

        const selectedCard = document.querySelector(`input[value="${method}"]`).closest('.payment-option').querySelector('.payment-card');
        selectedCard.classList.add('selected');
    }

    async processPayment(bookingData, paymentMethod) {
        try {
            switch (paymentMethod) {
                case 'midtrans':
                    return await this.processMidtransPayment(bookingData);
                case 'xendit':
                    return await this.processXenditPayment(bookingData);
                default:
                    throw new Error('Invalid payment method');
            }
        } catch (error) {
            console.error('Payment processing error:', error);
            throw error;
        }
    }

    async processMidtransPayment(bookingData) {
        // In a real application, you would call your backend API to create the transaction
        // For demo purposes, we'll simulate the Midtrans Snap payment
        
        const transactionData = {
            transaction_details: {
                order_id: `booking-${bookingData.id}-${Date.now()}`,
                gross_amount: Math.round(bookingData.totalAmount * 15000) // Convert USD to IDR (approximate)
            },
            credit_card: {
                secure: true
            },
            item_details: [{
                id: bookingData.eventId,
                price: Math.round(bookingData.pricePerTicket * 15000),
                quantity: bookingData.quantity,
                name: bookingData.eventName,
                category: 'Event Ticket'
            }],
            customer_details: {
                first_name: window.app.user.name.split(' ')[0],
                last_name: window.app.user.name.split(' ').slice(1).join(' ') || '',
                email: window.app.user.email,
                phone: window.app.user.phone || '+62812345678'
            }
        };

        return new Promise((resolve, reject) => {
            // For demo purposes, we'll simulate a successful payment
            // In production, you would use: window.snap.pay(snapToken, {...})
            
            setTimeout(() => {
                // Simulate payment success
                const paymentResult = {
                    status_code: '200',
                    status_message: 'Success, transaction is found',
                    transaction_id: `midtrans-${Date.now()}`,
                    order_id: transactionData.transaction_details.order_id,
                    payment_type: 'credit_card',
                    transaction_time: new Date().toISOString(),
                    transaction_status: 'settlement',
                    fraud_status: 'accept'
                };

                resolve(paymentResult);
            }, 2000);
        });
    }

    async processXenditPayment(bookingData) {
        // For demo purposes, we'll simulate Xendit payment
        // In production, you would integrate with Xendit's API
        
        const paymentData = {
            external_id: `booking-${bookingData.id}-${Date.now()}`,
            amount: Math.round(bookingData.totalAmount * 15000), // Convert USD to IDR
            description: `Ticket for ${bookingData.eventName}`,
            invoice_duration: 86400, // 24 hours
            customer: {
                given_names: window.app.user.name.split(' ')[0],
                surname: window.app.user.name.split(' ').slice(1).join(' ') || '',
                email: window.app.user.email,
                mobile_number: window.app.user.phone || '+62812345678'
            },
            customer_notification_preference: {
                invoice_created: ['email'],
                invoice_reminder: ['email'],
                invoice_paid: ['email']
            },
            success_redirect_url: window.location.href,
            failure_redirect_url: window.location.href
        };

        return new Promise((resolve, reject) => {
            // Simulate Xendit payment process
            setTimeout(() => {
                const paymentResult = {
                    id: `xendit-${Date.now()}`,
                    external_id: paymentData.external_id,
                    user_id: 'demo-user',
                    status: 'SETTLED',
                    merchant_name: 'BookingTicket',
                    amount: paymentData.amount,
                    paid_amount: paymentData.amount,
                    bank_code: 'BCA',
                    paid_at: new Date().toISOString(),
                    payer_email: window.app.user.email,
                    description: paymentData.description,
                    invoice_url: `https://checkout-staging.xendit.co/web/${Date.now()}`
                };

                resolve(paymentResult);
            }, 2000);
        });
    }

    // Show payment loading modal
    showPaymentLoading(paymentMethod) {
        const modal = document.createElement('div');
        modal.className = 'modal show payment-loading-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-body" style="text-align: center; padding: 3rem;">
                    <div class="payment-loading">
                        <div class="loading-logo">
                            <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" class="logo-loading">
                                <circle cx="40" cy="40" r="35" fill="#6366f1" stroke="rgba(255,255,255,0.3)" stroke-width="3"/>
                                <path d="M24 28h32c2 0 4 2 4 4v16c0 2-2 4-4 4H24c-2 0-4-2-4-4V32c0-2 2-4 4-4z" fill="white" opacity="0.9"/>
                                <circle cx="32" cy="40" r="3" fill="#6366f1"/>
                                <circle cx="40" cy="40" r="3" fill="#6366f1"/>
                                <circle cx="48" cy="40" r="3" fill="#6366f1"/>
                                <path d="M40 15l-4 12h6l-2 8 4-12h-6l2-8z" fill="white" opacity="0.8"/>
                            </svg>
                        </div>
                        <h3>Processing Payment</h3>
                        <p>Please wait while we process your payment via ${paymentMethod === 'midtrans' ? 'Midtrans' : 'Xendit'}...</p>
                        <div class="payment-steps">
                            <div class="step active">
                                <i class="fas fa-credit-card"></i>
                                <span>Initiating Payment</span>
                            </div>
                            <div class="step" id="step-processing">
                                <i class="fas fa-sync-alt fa-spin"></i>
                                <span>Processing...</span>
                            </div>
                            <div class="step" id="step-complete">
                                <i class="fas fa-check-circle"></i>
                                <span>Complete</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Animate steps
        setTimeout(() => {
            document.getElementById('step-processing').classList.add('active');
        }, 1000);

        return modal;
    }

    hidePaymentLoading(modal) {
        if (modal) {
            modal.remove();
        }
    }

    // Generate payment receipt
    generatePaymentReceipt(booking, paymentResult) {
        return {
            receiptId: `RCP-${Date.now()}`,
            bookingId: booking.id,
            paymentId: paymentResult.transaction_id || paymentResult.id,
            paymentMethod: paymentResult.payment_type || 'xendit',
            amount: booking.totalAmount,
            currency: 'USD',
            status: 'paid',
            paidAt: new Date().toISOString(),
            eventName: booking.eventName,
            eventDate: booking.eventDate,
            quantity: booking.quantity,
            customerName: window.app.user.name,
            customerEmail: window.app.user.email
        };
    }

    // Validate payment status (for webhook simulation)
    async validatePaymentStatus(paymentId, paymentMethod) {
        // In production, this would call your backend to verify payment status
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    status: 'success',
                    verified: true,
                    paymentId: paymentId,
                    method: paymentMethod
                });
            }, 1000);
        });
    }

    // Format currency for display
    formatCurrency(amount, currency = 'USD') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    }

    // Convert USD to IDR for Indonesian payment gateways
    convertToIDR(usdAmount) {
        const exchangeRate = 15000; // Approximate rate, in production use real-time rates
        return Math.round(usdAmount * exchangeRate);
    }

    // Get payment method display info
    getPaymentMethodInfo(method) {
        const methods = {
            midtrans: {
                name: 'Midtrans',
                logo: 'https://midtrans.com/assets/images/logo-midtrans.png',
                description: 'Secure payment via Midtrans',
                supportedMethods: ['Credit Card', 'Bank Transfer', 'GoPay', 'OVO', 'DANA']
            },
            xendit: {
                name: 'Xendit',
                logo: 'https://xendit.co/wp-content/uploads/2022/01/xendit-logo.svg',
                description: 'Secure payment via Xendit',
                supportedMethods: ['Virtual Account', 'E-Wallet', 'Retail Outlet', 'Credit Card']
            }
        };

        return methods[method] || null;
    }

    // Handle payment success
    onPaymentSuccess(booking, paymentResult) {
        // Generate receipt
        const receipt = this.generatePaymentReceipt(booking, paymentResult);
        
        // Store receipt
        this.storePaymentReceipt(receipt);
        
        // Update booking status
        booking.status = 'confirmed';
        booking.paymentId = paymentResult.transaction_id || paymentResult.id;
        booking.paymentMethod = paymentResult.payment_type || 'xendit';
        booking.paidAt = new Date().toISOString();
        
        // Show success message
        window.app.showToast('Payment successful! Your tickets are confirmed.', 'success');
        
        // Create notification
        if (window.notificationsManager) {
            window.notificationsManager.createBookingNotification(booking);
        }
        
        return receipt;
    }

    // Handle payment failure
    onPaymentFailure(error) {
        console.error('Payment failed:', error);
        window.app.showToast('Payment failed. Please try again.', 'error');
        
        // Create notification for failed payment
        if (window.notificationsManager) {
            window.notificationsManager.addNotification({
                title: 'Payment Failed',
                message: 'Your payment could not be processed. Please try again or contact support.',
                type: 'system'
            });
        }
    }

    // Store payment receipt
    storePaymentReceipt(receipt) {
        try {
            const receipts = JSON.parse(localStorage.getItem('bookingTicketReceipts') || '[]');
            receipts.push(receipt);
            localStorage.setItem('bookingTicketReceipts', JSON.stringify(receipts));
        } catch (error) {
            console.error('Error storing payment receipt:', error);
        }
    }

    // Get stored receipts
    getStoredReceipts(userId) {
        try {
            const receipts = JSON.parse(localStorage.getItem('bookingTicketReceipts') || '[]');
            return receipts.filter(receipt => receipt.customerEmail === window.app.user?.email);
        } catch (error) {
            console.error('Error retrieving receipts:', error);
            return [];
        }
    }
}

// Initialize payment manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.paymentManager = new PaymentManager();
});