// Reviews & Ratings Manager
class ReviewsManager {
    constructor() {
        this.reviews = [];
        this.currentEventId = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadReviews();
    }

    setupEventListeners() {
        // Review form submission
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'reviewForm') {
                e.preventDefault();
                this.handleReviewSubmission(e.target);
            }
        });

        // Rating stars interaction
        document.addEventListener('click', (e) => {
            if (e.target.closest('.rating-stars')) {
                this.handleStarRating(e.target);
            }
        });

        // Helpful votes
        document.addEventListener('click', (e) => {
            if (e.target.closest('.vote-btn')) {
                this.handleHelpfulVote(e.target.closest('.vote-btn'));
            }
        });

        // Review filters
        document.addEventListener('change', (e) => {
            if (e.target.id === 'reviewCategoryFilter' || e.target.id === 'reviewRatingFilter') {
                this.applyFilters();
            }
        });
    }

    loadReviews() {
        try {
            const stored = localStorage.getItem('bookingTicketReviews');
            this.reviews = stored ? JSON.parse(stored) : [];
            this.renderReviews();
            this.updateStats();
        } catch (error) {
            console.error('Error loading reviews:', error);
            this.reviews = [];
        }
    }

    renderReviews() {
        const container = document.getElementById('reviewsContainer');
        if (!container) return;

        if (this.reviews.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-star"></i>
                    <h3>No reviews yet</h3>
                    <p>Be the first to review an event!</p>
                </div>
            `;
            return;
        }

        // Sort reviews by date (newest first)
        const sortedReviews = [...this.reviews].sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        container.innerHTML = sortedReviews.map(review => 
            this.createReviewCard(review)
        ).join('');
    }

    createReviewCard(review) {
        const userInitial = review.userName.charAt(0).toUpperCase();
        const stars = this.generateStars(review.rating);
        const timeAgo = this.getTimeAgo(review.createdAt);

        return `
            <div class="review-card" data-review-id="${review.id}">
                <div class="review-header">
                    <div class="review-user">
                        <div class="user-avatar">${userInitial}</div>
                        <div class="user-info">
                            <h4>${review.userName}</h4>
                            <p>${timeAgo}</p>
                        </div>
                    </div>
                    <div class="review-rating">
                        <div class="stars">${stars}</div>
                        <span class="rating-value">${review.rating}/5</span>
                    </div>
                </div>
                <div class="review-content">
                    <h3>${review.title}</h3>
                    <p class="review-text">${review.text}</p>
                    <div class="review-event">
                        <i class="fas fa-calendar"></i>
                        <span>${review.eventName}</span>
                    </div>
                </div>
                <div class="review-actions">
                    <div class="helpful-votes">
                        <button class="vote-btn ${review.userVote === 'helpful' ? 'voted' : ''}" 
                                data-review-id="${review.id}" data-vote="helpful">
                            <i class="fas fa-thumbs-up"></i>
                            Helpful (${review.helpfulVotes || 0})
                        </button>
                        <button class="vote-btn ${review.userVote === 'not-helpful' ? 'voted' : ''}" 
                                data-review-id="${review.id}" data-vote="not-helpful">
                            <i class="fas fa-thumbs-down"></i>
                            Not Helpful (${review.notHelpfulVotes || 0})
                        </button>
                    </div>
                    <div class="review-meta">
                        <span class="event-category">${review.eventCategory}</span>
                    </div>
                </div>
            </div>
        `;
    }

    generateStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            stars += `<i class="fas fa-star ${i <= rating ? 'filled' : ''}"></i>`;
        }
        return stars;
    }

    getTimeAgo(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
        if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
        
        return date.toLocaleDateString();
    }

    showReviewModal(eventId) {
        this.currentEventId = eventId;
        const event = this.getEventById(eventId);
        
        if (!event) {
            window.app.showToast('Event not found', 'error');
            return;
        }

        // Update modal title
        const modalTitle = document.querySelector('#reviewModal .modal-header h3');
        if (modalTitle) {
            modalTitle.textContent = `Review: ${event.name}`;
        }

        // Reset form
        this.resetReviewForm();
        
        window.app.showModal('reviewModal');
    }

    resetReviewForm() {
        const form = document.getElementById('reviewForm');
        if (form) {
            form.reset();
        }

        // Reset star rating
        const stars = document.querySelectorAll('#ratingStars .fas');
        stars.forEach(star => star.classList.remove('active'));
    }

    handleStarRating(target) {
        const star = target.closest('.fas');
        if (!star) return;

        const rating = parseInt(star.dataset.rating);
        const stars = document.querySelectorAll('#ratingStars .fas');
        
        stars.forEach((s, index) => {
            if (index < rating) {
                s.classList.add('active');
            } else {
                s.classList.remove('active');
            }
        });
    }

    async handleReviewSubmission(form) {
        if (!window.app.user) {
            window.app.showToast('Please login to submit a review', 'warning');
            return;
        }

        const formData = new FormData(form);
        const rating = document.querySelectorAll('#ratingStars .fas.active').length;
        const title = formData.get('reviewTitle') || document.getElementById('reviewTitle').value;
        const text = formData.get('reviewText') || document.getElementById('reviewText').value;

        if (rating === 0) {
            window.app.showToast('Please select a rating', 'warning');
            return;
        }

        if (!title.trim() || !text.trim()) {
            window.app.showToast('Please fill in all fields', 'warning');
            return;
        }

        const event = this.getEventById(this.currentEventId);
        
        const review = {
            id: window.app.generateId(),
            eventId: this.currentEventId,
            eventName: event.name,
            eventCategory: event.category,
            userId: window.app.user.id,
            userName: window.app.user.name,
            rating: rating,
            title: title.trim(),
            text: text.trim(),
            createdAt: new Date().toISOString(),
            helpfulVotes: 0,
            notHelpfulVotes: 0,
            userVote: null
        };

        this.reviews.push(review);
        this.saveReviews();
        this.renderReviews();
        this.updateStats();

        // Award points for reviewing
        if (window.loyaltyManager) {
            window.loyaltyManager.awardPoints(50, 'Event Review');
        }

        window.app.hideModal('reviewModal');
        window.app.showToast('Review submitted successfully!', 'success');
    }

    handleHelpfulVote(button) {
        if (!window.app.user) {
            window.app.showToast('Please login to vote', 'warning');
            return;
        }

        const reviewId = button.dataset.reviewId;
        const voteType = button.dataset.vote;
        const review = this.reviews.find(r => r.id === reviewId);

        if (!review) return;

        // Toggle vote
        if (review.userVote === voteType) {
            // Remove vote
            if (voteType === 'helpful') {
                review.helpfulVotes = Math.max(0, (review.helpfulVotes || 0) - 1);
            } else {
                review.notHelpfulVotes = Math.max(0, (review.notHelpfulVotes || 0) - 1);
            }
            review.userVote = null;
        } else {
            // Add/change vote
            if (review.userVote === 'helpful') {
                review.helpfulVotes = Math.max(0, (review.helpfulVotes || 0) - 1);
            } else if (review.userVote === 'not-helpful') {
                review.notHelpfulVotes = Math.max(0, (review.notHelpfulVotes || 0) - 1);
            }

            if (voteType === 'helpful') {
                review.helpfulVotes = (review.helpfulVotes || 0) + 1;
            } else {
                review.notHelpfulVotes = (review.notHelpfulVotes || 0) + 1;
            }
            review.userVote = voteType;
        }

        this.saveReviews();
        this.renderReviews();
    }

    applyFilters() {
        const categoryFilter = document.getElementById('reviewCategoryFilter')?.value;
        const ratingFilter = document.getElementById('reviewRatingFilter')?.value;

        let filteredReviews = [...this.reviews];

        if (categoryFilter) {
            filteredReviews = filteredReviews.filter(review => 
                review.eventCategory.toLowerCase() === categoryFilter.toLowerCase()
            );
        }

        if (ratingFilter) {
            const minRating = parseInt(ratingFilter);
            filteredReviews = filteredReviews.filter(review => 
                review.rating >= minRating
            );
        }

        this.renderFilteredReviews(filteredReviews);
    }

    renderFilteredReviews(reviews) {
        const container = document.getElementById('reviewsContainer');
        if (!container) return;

        if (reviews.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-filter"></i>
                    <h3>No reviews match your filters</h3>
                    <p>Try adjusting your filter criteria</p>
                </div>
            `;
            return;
        }

        const sortedReviews = reviews.sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        container.innerHTML = sortedReviews.map(review => 
            this.createReviewCard(review)
        ).join('');
    }

    updateStats() {
        const totalReviews = this.reviews.length;
        const averageRating = totalReviews > 0 ? 
            (this.reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1) : 
            '0.0';
        const topRatedEvents = this.reviews.filter(r => r.rating >= 4).length;

        // Update stats display
        document.getElementById('totalReviews').textContent = totalReviews;
        document.getElementById('averageRating').textContent = averageRating;
        document.getElementById('topRatedEvents').textContent = topRatedEvents;

        // Update rating breakdown
        this.updateRatingBreakdown();
    }

    updateRatingBreakdown() {
        const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        
        this.reviews.forEach(review => {
            ratingCounts[review.rating]++;
        });

        const total = this.reviews.length;

        for (let rating = 1; rating <= 5; rating++) {
            const count = ratingCounts[rating];
            const percentage = total > 0 ? (count / total) * 100 : 0;
            
            const bar = document.querySelector(`.rating-bar[data-rating="${rating}"]`);
            if (bar) {
                const fill = bar.querySelector('.fill');
                const countSpan = bar.querySelector('.count');
                
                if (fill) fill.style.width = `${percentage}%`;
                if (countSpan) countSpan.textContent = count;
            }
        }
    }

    getEventById(eventId) {
        // Try to get from events manager first
        if (window.eventsManager?.events) {
            const event = window.eventsManager.events.find(e => e.id === eventId);
            if (event) return event;
        }

        // Fallback to mock events
        const mockEvents = window.app.getMockEvents();
        return mockEvents.find(e => e.id === eventId);
    }

    getEventReviews(eventId) {
        return this.reviews.filter(review => review.eventId === eventId);
    }

    getEventAverageRating(eventId) {
        const eventReviews = this.getEventReviews(eventId);
        if (eventReviews.length === 0) return 0;
        
        const sum = eventReviews.reduce((total, review) => total + review.rating, 0);
        return (sum / eventReviews.length).toFixed(1);
    }

    saveReviews() {
        try {
            localStorage.setItem('bookingTicketReviews', JSON.stringify(this.reviews));
        } catch (error) {
            console.error('Error saving reviews:', error);
        }
    }

    // Get top rated events
    getTopRatedEvents(limit = 10) {
        const eventRatings = {};
        
        this.reviews.forEach(review => {
            if (!eventRatings[review.eventId]) {
                eventRatings[review.eventId] = {
                    eventId: review.eventId,
                    eventName: review.eventName,
                    eventCategory: review.eventCategory,
                    ratings: [],
                    totalRating: 0,
                    reviewCount: 0
                };
            }
            
            eventRatings[review.eventId].ratings.push(review.rating);
            eventRatings[review.eventId].totalRating += review.rating;
            eventRatings[review.eventId].reviewCount++;
        });

        return Object.values(eventRatings)
            .map(event => ({
                ...event,
                averageRating: event.totalRating / event.reviewCount
            }))
            .filter(event => event.reviewCount >= 3) // Minimum 3 reviews
            .sort((a, b) => b.averageRating - a.averageRating)
            .slice(0, limit);
    }
}

// Initialize reviews manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.reviewsManager = new ReviewsManager();
});