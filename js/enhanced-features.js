// Enhanced Features Manager - Live Chat, Social Feed, Gamification, etc.
class EnhancedFeaturesManager {
    constructor() {
        this.chatOpen = false;
        this.currentTheme = 'dark';
        this.userBadges = [];
        this.socialPosts = [];
        this.priceAlerts = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadUserPreferences();
        this.initializeLiveChat();
        this.initializeThemeToggle();
        this.initializeGamification();
        this.loadSocialFeed();
    }

    setupEventListeners() {
        // Live Chat
        document.addEventListener('click', (e) => {
            if (e.target.closest('.chat-toggle')) {
                this.toggleLiveChat();
            }
            if (e.target.closest('.chat-send-btn')) {
                this.sendChatMessage();
            }
        });

        // Theme Toggle
        document.addEventListener('click', (e) => {
            if (e.target.closest('.theme-toggle')) {
                this.toggleTheme();
            }
        });

        // Social Feed
        document.addEventListener('click', (e) => {
            if (e.target.closest('.post-btn')) {
                this.createSocialPost();
            }
            if (e.target.closest('.like-btn')) {
                this.toggleLike(e.target.closest('.like-btn'));
            }
            if (e.target.closest('#loadMorePosts')) {
                this.loadMorePosts();
            }
        });

        // Price Alerts
        document.addEventListener('click', (e) => {
            if (e.target.closest('.price-alert-btn')) {
                this.setupPriceAlert(e.target.closest('.price-alert-btn'));
            }
        });

        // Virtual Preview
        document.addEventListener('click', (e) => {
            if (e.target.closest('.virtual-preview-btn')) {
                this.openVirtualPreview(e.target.closest('.virtual-preview-btn'));
            }
        });

        // Check-in
        document.addEventListener('click', (e) => {
            if (e.target.closest('.checkin-btn')) {
                this.performEventCheckin(e.target.closest('.checkin-btn'));
            }
        });

        // Chat input enter key
        document.addEventListener('keypress', (e) => {
            if (e.target.closest('.chat-input') && e.key === 'Enter') {
                this.sendChatMessage();
            }
        });
    }

    // Live Chat Support
    initializeLiveChat() {
        this.createChatWidget();
    }

    createChatWidget() {
        const chatWidget = document.createElement('div');
        chatWidget.className = 'chat-widget';
        chatWidget.innerHTML = `
            <div class="chat-toggle" title="Live Support">
                <i class="fas fa-comments"></i>
                <span class="chat-badge" id="chatBadge" style="display: none;">1</span>
            </div>
            <div class="chat-window" id="chatWindow" style="display: none;">
                <div class="chat-header">
                    <div class="chat-agent">
                        <div class="agent-avatar">
                            <i class="fas fa-headset"></i>
                        </div>
                        <div class="agent-info">
                            <h4>BookingTicket Support</h4>
                            <span class="agent-status online">Online</span>
                        </div>
                    </div>
                    <button class="chat-minimize">
                        <i class="fas fa-minus"></i>
                    </button>
                </div>
                <div class="chat-messages" id="chatMessages">
                    <div class="chat-message agent-message">
                        <div class="message-content">
                            <p>Hi! 👋 I'm here to help you with any questions about events or bookings. How can I assist you today?</p>
                        </div>
                        <div class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    </div>
                </div>
                <div class="chat-input-container">
                    <input type="text" class="chat-input" placeholder="Type your message..." maxlength="500">
                    <button class="chat-send-btn">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </div>
                <div class="chat-quick-actions">
                    <button class="quick-action" data-message="I need help with booking">Booking Help</button>
                    <button class="quick-action" data-message="How do I get refund?">Refunds</button>
                    <button class="quick-action" data-message="Event not showing up">Technical Issue</button>
                </div>
            </div>
        `;

        document.body.appendChild(chatWidget);

        // Quick action buttons
        chatWidget.addEventListener('click', (e) => {
            if (e.target.closest('.quick-action')) {
                const message = e.target.dataset.message;
                this.sendChatMessage(message);
            }
            if (e.target.closest('.chat-minimize')) {
                this.toggleLiveChat();
            }
        });
    }

    toggleLiveChat() {
        const chatWindow = document.getElementById('chatWindow');
        const chatToggle = document.querySelector('.chat-toggle');
        
        this.chatOpen = !this.chatOpen;
        
        if (this.chatOpen) {
            chatWindow.style.display = 'flex';
            chatToggle.classList.add('active');
            document.getElementById('chatBadge').style.display = 'none';
        } else {
            chatWindow.style.display = 'none';
            chatToggle.classList.remove('active');
        }
    }

    sendChatMessage(predefinedMessage = null) {
        const chatInput = document.querySelector('.chat-input');
        const message = predefinedMessage || chatInput.value.trim();
        
        if (!message) return;

        const chatMessages = document.getElementById('chatMessages');
        
        // Add user message
        const userMessage = document.createElement('div');
        userMessage.className = 'chat-message user-message';
        userMessage.innerHTML = `
            <div class="message-content">
                <p>${message}</p>
            </div>
            <div class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
        `;
        
        chatMessages.appendChild(userMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        if (!predefinedMessage) {
            chatInput.value = '';
        }
        
        // Simulate agent response
        setTimeout(() => {
            this.simulateAgentResponse(message);
        }, 1000 + Math.random() * 2000);
    }

    simulateAgentResponse(userMessage) {
        const responses = {
            'booking': "I'd be happy to help you with booking! You can browse events, select tickets, and complete payment securely. Do you need help with a specific event?",
            'refund': "For refunds, please go to 'My Tickets' and select the ticket you want to refund. Refunds are processed within 3-5 business days for cancelled events.",
            'technical': "I'm sorry you're experiencing technical issues. Please try refreshing the page or clearing your browser cache. If the problem persists, I can escalate this to our technical team.",
            'payment': "We accept all major credit cards, PayPal, Midtrans, and Xendit. All payments are secured with bank-level encryption. Is there a specific payment issue?",
            'default': "Thank you for your message! Let me connect you with the right information. Is there anything specific about events or bookings I can help you with?"
        };

        let response = responses.default;
        const lowerMessage = userMessage.toLowerCase();
        
        if (lowerMessage.includes('book') || lowerMessage.includes('ticket')) {
            response = responses.booking;
        } else if (lowerMessage.includes('refund') || lowerMessage.includes('cancel')) {
            response = responses.refund;
        } else if (lowerMessage.includes('not working') || lowerMessage.includes('error') || lowerMessage.includes('problem')) {
            response = responses.technical;
        } else if (lowerMessage.includes('payment') || lowerMessage.includes('pay')) {
            response = responses.payment;
        }

        const chatMessages = document.getElementById('chatMessages');
        const agentMessage = document.createElement('div');
        agentMessage.className = 'chat-message agent-message';
        agentMessage.innerHTML = `
            <div class="message-content">
                <p>${response}</p>
            </div>
            <div class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
        `;
        
        chatMessages.appendChild(agentMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Theme Toggle
    initializeThemeToggle() {
        this.createThemeToggle();
        this.applyTheme();
    }

    createThemeToggle() {
        const themeToggle = document.createElement('div');
        themeToggle.className = 'theme-toggle-container';
        themeToggle.innerHTML = `
            <button class="theme-toggle" title="Toggle Theme">
                <i class="fas fa-moon"></i>
                <i class="fas fa-sun"></i>
            </button>
        `;

        // Add to navigation
        const navAuth = document.querySelector('.nav-auth');
        if (navAuth) {
            navAuth.insertBefore(themeToggle, navAuth.firstChild);
        }
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme();
        this.saveThemePreference();
        
        window.app.showToast(`Switched to ${this.currentTheme} theme`, 'success');
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.classList.toggle('light-mode', this.currentTheme === 'light');
        }
    }

    saveThemePreference() {
        localStorage.setItem('userTheme', this.currentTheme);
    }

    // Gamification System
    initializeGamification() {
        this.loadUserBadges();
        this.createBadgeNotification();
    }

    loadUserBadges() {
        try {
            const savedBadges = localStorage.getItem('userBadges');
            this.userBadges = savedBadges ? JSON.parse(savedBadges) : [];
        } catch (error) {
            console.error('Error loading badges:', error);
            this.userBadges = [];
        }
    }

    awardBadge(badgeId, badgeName, description, icon) {
        if (this.userBadges.some(badge => badge.id === badgeId)) {
            return; // Badge already earned
        }

        const newBadge = {
            id: badgeId,
            name: badgeName,
            description: description,
            icon: icon,
            earnedAt: new Date().toISOString()
        };

        this.userBadges.push(newBadge);
        localStorage.setItem('userBadges', JSON.stringify(this.userBadges));
        
        this.showBadgeNotification(newBadge);
        
        // Award loyalty points
        if (window.loyaltyManager) {
            window.loyaltyManager.awardPoints(100, `Badge earned: ${badgeName}`);
        }
    }

    showBadgeNotification(badge) {
        const notification = document.createElement('div');
        notification.className = 'badge-notification';
        notification.innerHTML = `
            <div class="badge-notification-content">
                <div class="badge-icon">
                    <i class="${badge.icon}"></i>
                </div>
                <div class="badge-info">
                    <h4>🎉 Badge Earned!</h4>
                    <h3>${badge.name}</h3>
                    <p>${badge.description}</p>
                </div>
            </div>
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Remove after 5 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 5000);
    }

    createBadgeNotification() {
        // Check for badge achievements based on user activity
        if (window.app.user) {
            const bookings = window.bookingManager?.getUserBookings(window.app.user.id) || [];
            const favorites = window.favoritesManager?.getFavorites() || [];
            
            // First booking badge
            if (bookings.length === 1 && !this.userBadges.some(b => b.id === 'first_booking')) {
                this.awardBadge('first_booking', 'First Timer', 'Booked your first event!', 'fas fa-ticket-alt');
            }
            
            // Event enthusiast badge
            if (bookings.length >= 5 && !this.userBadges.some(b => b.id === 'enthusiast')) {
                this.awardBadge('enthusiast', 'Event Enthusiast', 'Booked 5 or more events!', 'fas fa-star');
            }
            
            // Social butterfly badge
            if (favorites.length >= 10 && !this.userBadges.some(b => b.id === 'social_butterfly')) {
                this.awardBadge('social_butterfly', 'Social Butterfly', 'Added 10+ events to favorites!', 'fas fa-heart');
            }
        }
    }

    // Social Feed
    loadSocialFeed() {
        try {
            const savedPosts = localStorage.getItem('socialPosts');
            this.socialPosts = savedPosts ? JSON.parse(savedPosts) : this.generateMockPosts();
        } catch (error) {
            console.error('Error loading social feed:', error);
            this.socialPosts = this.generateMockPosts();
        }
    }

    generateMockPosts() {
        return [
            {
                id: 1,
                user: 'Sarah Johnson',
                avatar: 'SJ',
                event: 'Summer Music Festival 2026',
                content: 'Amazing lineup this year! Can\'t wait for the headliners 🎵',
                image: null,
                likes: 24,
                comments: 8,
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                liked: false
            },
            {
                id: 2,
                user: 'Mike Chen',
                avatar: 'MC',
                event: 'Tech Conference 2026',
                content: 'Just got my tickets! The speaker lineup looks incredible. Who else is going?',
                image: null,
                likes: 15,
                comments: 12,
                timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
                liked: false
            },
            {
                id: 3,
                user: 'Emma Wilson',
                avatar: 'EW',
                event: 'Food & Wine Festival',
                content: 'Last year was phenomenal! Already planning my food tour route 🍷🧀',
                image: null,
                likes: 31,
                comments: 6,
                timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
                liked: true
            }
        ];
    }

    createSocialPost() {
        if (!window.app.user) {
            window.app.showToast('Please sign in to post', 'warning');
            return;
        }

        // Simple post creation - in real app would have a proper modal
        const content = prompt('Share your thoughts about an event:');
        if (!content) return;

        const newPost = {
            id: Date.now(),
            user: window.app.user.name,
            avatar: window.app.user.name.split(' ').map(n => n[0]).join(''),
            event: 'General',
            content: content,
            image: null,
            likes: 0,
            comments: 0,
            timestamp: new Date().toISOString(),
            liked: false
        };

        this.socialPosts.unshift(newPost);
        localStorage.setItem('socialPosts', JSON.stringify(this.socialPosts));
        
        window.app.showToast('Post shared successfully!', 'success');
        
        // Award badge for first post
        if (!this.userBadges.some(b => b.id === 'first_post')) {
            this.awardBadge('first_post', 'Voice Heard', 'Shared your first post!', 'fas fa-bullhorn');
        }
    }

    toggleLike(button) {
        const postId = parseInt(button.dataset.postId);
        const post = this.socialPosts.find(p => p.id === postId);
        
        if (post) {
            post.liked = !post.liked;
            post.likes += post.liked ? 1 : -1;
            
            button.classList.toggle('liked', post.liked);
            button.querySelector('.like-count').textContent = post.likes;
            
            localStorage.setItem('socialPosts', JSON.stringify(this.socialPosts));
        }
    }

    // Price Alerts
    setupPriceAlert(button) {
        if (!window.app.user) {
            window.app.showToast('Please sign in to set price alerts', 'warning');
            return;
        }

        const eventId = button.dataset.eventId;
        const currentPrice = parseFloat(button.dataset.currentPrice);
        
        const targetPrice = prompt(`Current price: $${currentPrice}\nEnter your target price for alerts:`);
        if (!targetPrice || isNaN(targetPrice)) return;

        const alert = {
            id: Date.now(),
            eventId: eventId,
            userId: window.app.user.id,
            targetPrice: parseFloat(targetPrice),
            currentPrice: currentPrice,
            createdAt: new Date().toISOString()
        };

        this.priceAlerts.push(alert);
        localStorage.setItem('priceAlerts', JSON.stringify(this.priceAlerts));
        
        window.app.showToast(`Price alert set for $${targetPrice}`, 'success');
        button.innerHTML = '<i class="fas fa-bell"></i> Alert Set';
        button.disabled = true;
    }

    // Virtual Preview
    openVirtualPreview(button) {
        const eventId = button.dataset.eventId;
        const eventName = button.dataset.eventName;
        
        // Create virtual preview modal
        const modal = document.createElement('div');
        modal.className = 'modal virtual-preview-modal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <h3>🏟️ Virtual Venue Tour - ${eventName}</h3>
                    <button class="modal-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="virtual-preview-container">
                        <div class="preview-main">
                            <div class="preview-stage">
                                <div class="stage-area">
                                    <div class="stage-lights"></div>
                                    <div class="stage-platform">STAGE</div>
                                </div>
                            </div>
                            <div class="seating-areas">
                                <div class="seating-section vip" data-section="vip">
                                    <div class="section-label">VIP Section</div>
                                    <div class="seats"></div>
                                </div>
                                <div class="seating-section premium" data-section="premium">
                                    <div class="section-label">Premium</div>
                                    <div class="seats"></div>
                                </div>
                                <div class="seating-section general" data-section="general">
                                    <div class="section-label">General Admission</div>
                                    <div class="seats"></div>
                                </div>
                            </div>
                        </div>
                        <div class="preview-controls">
                            <h4>Select Your View</h4>
                            <div class="view-buttons">
                                <button class="view-btn active" data-view="overview">Overview</button>
                                <button class="view-btn" data-view="vip">VIP View</button>
                                <button class="view-btn" data-view="premium">Premium View</button>
                                <button class="view-btn" data-view="general">General View</button>
                            </div>
                            <div class="view-info">
                                <h5 id="viewTitle">Venue Overview</h5>
                                <p id="viewDescription">Get a complete view of the venue layout and seating arrangements.</p>
                                <div class="view-stats">
                                    <div class="stat">
                                        <span class="stat-label">Distance to Stage:</span>
                                        <span class="stat-value" id="stageDistance">Varies</span>
                                    </div>
                                    <div class="stat">
                                        <span class="stat-label">View Quality:</span>
                                        <span class="stat-value" id="viewQuality">Excellent</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        modal.style.display = 'flex';

        // Add event listeners for view switching
        modal.addEventListener('click', (e) => {
            if (e.target.closest('.modal-close')) {
                document.body.removeChild(modal);
            }
            if (e.target.closest('.view-btn')) {
                this.switchVirtualView(e.target.dataset.view, modal);
            }
        });

        // Generate seats for each section
        this.generateVirtualSeats(modal);
    }

    switchVirtualView(view, modal) {
        const viewButtons = modal.querySelectorAll('.view-btn');
        const viewTitle = modal.querySelector('#viewTitle');
        const viewDescription = modal.querySelector('#viewDescription');
        const stageDistance = modal.querySelector('#stageDistance');
        const viewQuality = modal.querySelector('#viewQuality');

        viewButtons.forEach(btn => btn.classList.remove('active'));
        modal.querySelector(`[data-view="${view}"]`).classList.add('active');

        const viewData = {
            overview: {
                title: 'Venue Overview',
                description: 'Get a complete view of the venue layout and seating arrangements.',
                distance: 'Varies',
                quality: 'Excellent'
            },
            vip: {
                title: 'VIP Section View',
                description: 'Premium front-row experience with the best view of the stage.',
                distance: '15-30 feet',
                quality: 'Outstanding'
            },
            premium: {
                title: 'Premium Section View',
                description: 'Great view with comfortable seating and easy venue access.',
                distance: '50-80 feet',
                quality: 'Excellent'
            },
            general: {
                title: 'General Admission View',
                description: 'Good view of the stage with affordable pricing.',
                distance: '100-200 feet',
                quality: 'Good'
            }
        };

        const data = viewData[view];
        viewTitle.textContent = data.title;
        viewDescription.textContent = data.description;
        stageDistance.textContent = data.distance;
        viewQuality.textContent = data.quality;

        // Highlight selected section
        modal.querySelectorAll('.seating-section').forEach(section => {
            section.classList.remove('highlighted');
        });
        
        if (view !== 'overview') {
            modal.querySelector(`[data-section="${view}"]`)?.classList.add('highlighted');
        }
    }

    generateVirtualSeats(modal) {
        const sections = modal.querySelectorAll('.seating-section .seats');
        sections.forEach((seatsContainer, index) => {
            const seatCount = [20, 40, 60][index]; // VIP, Premium, General
            for (let i = 0; i < seatCount; i++) {
                const seat = document.createElement('div');
                seat.className = 'virtual-seat';
                seat.style.animationDelay = `${i * 0.02}s`;
                seatsContainer.appendChild(seat);
            }
        });
    }

    // Event Check-in with Geolocation
    performEventCheckin(button) {
        if (!window.app.user) {
            window.app.showToast('Please sign in to check in', 'warning');
            return;
        }

        const eventId = button.dataset.eventId;
        const eventName = button.dataset.eventName;

        if (!navigator.geolocation) {
            window.app.showToast('Geolocation not supported by this browser', 'error');
            return;
        }

        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking Location...';
        button.disabled = true;

        navigator.geolocation.getCurrentPosition(
            (position) => {
                // Simulate venue location check
                const userLat = position.coords.latitude;
                const userLng = position.coords.longitude;
                
                // Mock venue coordinates (in real app, would fetch from database)
                const venueLat = userLat + (Math.random() - 0.5) * 0.01; // Simulate nearby venue
                const venueLng = userLng + (Math.random() - 0.5) * 0.01;
                
                const distance = this.calculateDistance(userLat, userLng, venueLat, venueLng);
                
                if (distance < 0.5) { // Within 500 meters
                    this.completeCheckin(eventId, eventName, button);
                } else {
                    button.innerHTML = '<i class="fas fa-map-marker-alt"></i> Check In';
                    button.disabled = false;
                    window.app.showToast('You must be at the venue to check in', 'error');
                }
            },
            (error) => {
                button.innerHTML = '<i class="fas fa-map-marker-alt"></i> Check In';
                button.disabled = false;
                window.app.showToast('Unable to get your location', 'error');
            }
        );
    }

    completeCheckin(eventId, eventName, button) {
        // Save check-in
        const checkins = JSON.parse(localStorage.getItem('eventCheckins') || '[]');
        checkins.push({
            eventId: eventId,
            userId: window.app.user.id,
            timestamp: new Date().toISOString(),
            location: 'Venue'
        });
        localStorage.setItem('eventCheckins', JSON.stringify(checkins));

        button.innerHTML = '<i class="fas fa-check"></i> Checked In';
        button.classList.add('checked-in');
        button.disabled = true;

        window.app.showToast(`Successfully checked in to ${eventName}!`, 'success');

        // Award badge and points
        this.awardBadge('first_checkin', 'Event Goer', 'Checked in to your first event!', 'fas fa-map-marker-alt');
        
        if (window.loyaltyManager) {
            window.loyaltyManager.awardPoints(25, 'Event check-in');
        }
    }

    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371; // Earth's radius in kilometers
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    loadUserPreferences() {
        try {
            const savedTheme = localStorage.getItem('userTheme');
            if (savedTheme) {
                this.currentTheme = savedTheme;
            }
        } catch (error) {
            console.error('Error loading preferences:', error);
        }
    }

    // Add enhanced features to event cards
    enhanceEventCardsWithNewFeatures() {
        const eventCards = document.querySelectorAll('.event-card');
        
        eventCards.forEach(card => {
            const eventId = card.dataset.eventId;
            if (!eventId) return;

            // Add enhanced action buttons
            let enhancedActions = card.querySelector('.enhanced-actions');
            if (!enhancedActions) {
                enhancedActions = document.createElement('div');
                enhancedActions.className = 'enhanced-actions';
                
                const price = Math.floor(Math.random() * 200) + 50; // Mock price
                const eventName = card.querySelector('.event-title')?.textContent || 'Event';
                
                enhancedActions.innerHTML = `
                    <button class="action-btn virtual-preview-btn" data-event-id="${eventId}" data-event-name="${eventName}" title="Virtual Venue Tour">
                        <i class="fas fa-vr-cardboard"></i>
                    </button>
                    <button class="action-btn price-alert-btn" data-event-id="${eventId}" data-current-price="${price}" title="Set Price Alert">
                        <i class="fas fa-bell"></i>
                    </button>
                    <button class="action-btn checkin-btn" data-event-id="${eventId}" data-event-name="${eventName}" title="Check In" style="display: none;">
                        <i class="fas fa-map-marker-alt"></i>
                    </button>
                `;
                
                card.appendChild(enhancedActions);
            }
        });
    }

    // Initialize all enhanced features
    initializeEnhancedFeatures() {
        this.enhanceEventCardsWithNewFeatures();
        this.createBadgeNotification();
        this.renderSocialFeed();
        this.renderBadgesPage();
        
        // Show chat badge if user hasn't used chat
        const hasUsedChat = localStorage.getItem('hasUsedChat');
        if (!hasUsedChat) {
            setTimeout(() => {
                document.getElementById('chatBadge').style.display = 'block';
            }, 5000);
        }
    }

    // Render Social Feed
    renderSocialFeed() {
        const socialPostsContainer = document.getElementById('socialPosts');
        if (!socialPostsContainer) return;

        socialPostsContainer.innerHTML = this.socialPosts.map(post => this.createSocialPostHTML(post)).join('');
    }

    createSocialPostHTML(post) {
        const timeAgo = this.getTimeAgo(new Date(post.timestamp));
        
        return `
            <div class="social-post">
                <div class="post-header">
                    <div class="post-avatar">${post.avatar}</div>
                    <div class="post-user-info">
                        <h4>${post.user}</h4>
                        <p>${post.event} • ${timeAgo}</p>
                    </div>
                </div>
                <div class="post-content">
                    ${post.content}
                </div>
                <div class="post-actions">
                    <button class="like-btn ${post.liked ? 'liked' : ''}" data-post-id="${post.id}">
                        <i class="fas fa-heart"></i>
                        <span class="like-count">${post.likes}</span>
                    </button>
                    <span class="post-stat">
                        <i class="fas fa-comment"></i>
                        ${post.comments} comments
                    </span>
                </div>
            </div>
        `;
    }

    getTimeAgo(date) {
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);
        
        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        return `${Math.floor(diffInSeconds / 86400)}d ago`;
    }

    // Render Badges Page
    renderBadgesPage() {
        const badgesGrid = document.getElementById('badgesGrid');
        if (!badgesGrid) return;

        // Update stats
        document.getElementById('totalBadges').textContent = this.userBadges.length;
        document.getElementById('badgePoints').textContent = this.userBadges.length * 100;
        document.getElementById('badgeRank').textContent = `#${Math.max(1, 50 - this.userBadges.length)}`;

        // All available badges
        const allBadges = [
            { id: 'first_booking', name: 'First Timer', description: 'Booked your first event!', icon: 'fas fa-ticket-alt' },
            { id: 'enthusiast', name: 'Event Enthusiast', description: 'Booked 5 or more events!', icon: 'fas fa-star' },
            { id: 'social_butterfly', name: 'Social Butterfly', description: 'Added 10+ events to favorites!', icon: 'fas fa-heart' },
            { id: 'first_post', name: 'Voice Heard', description: 'Shared your first post!', icon: 'fas fa-bullhorn' },
            { id: 'first_checkin', name: 'Event Goer', description: 'Checked in to your first event!', icon: 'fas fa-map-marker-alt' },
            { id: 'reviewer', name: 'Critic', description: 'Left your first review!', icon: 'fas fa-star-half-alt' },
            { id: 'early_bird', name: 'Early Bird', description: 'Booked tickets 30 days in advance!', icon: 'fas fa-clock' },
            { id: 'night_owl', name: 'Night Owl', description: 'Attended 3+ evening events!', icon: 'fas fa-moon' },
            { id: 'culture_lover', name: 'Culture Lover', description: 'Attended 5+ arts events!', icon: 'fas fa-palette' },
            { id: 'music_fan', name: 'Music Fan', description: 'Attended 5+ music events!', icon: 'fas fa-music' },
            { id: 'sports_fan', name: 'Sports Fan', description: 'Attended 5+ sports events!', icon: 'fas fa-football-ball' },
            { id: 'vip_member', name: 'VIP Member', description: 'Purchased VIP tickets 3+ times!', icon: 'fas fa-crown' }
        ];

        badgesGrid.innerHTML = allBadges.map(badge => {
            const earned = this.userBadges.some(userBadge => userBadge.id === badge.id);
            const earnedBadge = this.userBadges.find(userBadge => userBadge.id === badge.id);
            
            return `
                <div class="achievement-card ${earned ? 'unlocked' : ''}">
                    <div class="achievement-icon ${earned ? '' : 'locked'}">
                        <i class="${badge.icon}"></i>
                    </div>
                    <div class="achievement-title">${badge.name}</div>
                    <div class="achievement-description">${badge.description}</div>
                    ${earned ? `
                        <div class="achievement-date">
                            Earned ${new Date(earnedBadge.earnedAt).toLocaleDateString()}
                        </div>
                    ` : `
                        <div class="achievement-progress">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${Math.random() * 80}%"></div>
                            </div>
                        </div>
                    `}
                </div>
            `;
        }).join('');
    }

    // Load More Posts
    loadMorePosts() {
        const button = document.getElementById('loadMorePosts');
        const originalText = button.innerHTML;
        
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        button.disabled = true;
        
        setTimeout(() => {
            // Generate more mock posts
            const newPosts = [
                {
                    id: Date.now() + 1,
                    user: 'Alex Rodriguez',
                    avatar: 'AR',
                    event: 'Jazz Night',
                    content: 'The atmosphere was incredible! Great music and even better company 🎷',
                    image: null,
                    likes: Math.floor(Math.random() * 50),
                    comments: Math.floor(Math.random() * 20),
                    timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
                    liked: false
                },
                {
                    id: Date.now() + 2,
                    user: 'Lisa Park',
                    avatar: 'LP',
                    event: 'Art Gallery Opening',
                    content: 'Mind-blowing contemporary art exhibition. The interactive installations were my favorite part!',
                    image: null,
                    likes: Math.floor(Math.random() * 50),
                    comments: Math.floor(Math.random() * 20),
                    timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
                    liked: false
                }
            ];
            
            this.socialPosts.push(...newPosts);
            localStorage.setItem('socialPosts', JSON.stringify(this.socialPosts));
            
            // Append new posts to the feed
            const socialPostsContainer = document.getElementById('socialPosts');
            newPosts.forEach(post => {
                const postElement = document.createElement('div');
                postElement.innerHTML = this.createSocialPostHTML(post);
                socialPostsContainer.appendChild(postElement.firstElementChild);
            });
            
            button.innerHTML = originalText;
            button.disabled = false;
            
            window.app.showToast('New posts loaded!', 'success');
        }, 1500);
    }
}

// Initialize enhanced features manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.enhancedFeaturesManager = new EnhancedFeaturesManager();
    
    // Initialize features after other managers are loaded
    setTimeout(() => {
        window.enhancedFeaturesManager.initializeEnhancedFeatures();
    }, 1500);
});