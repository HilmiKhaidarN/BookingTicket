// Loyalty & Rewards Manager
class LoyaltyManager {
    constructor() {
        this.userPoints = 0;
        this.userTier = 'Bronze';
        this.achievements = [];
        this.availableRewards = [];
        this.userAchievements = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeRewards();
        this.loadUserData();
    }

    setupEventListeners() {
        // Reward redemption
        document.addEventListener('click', (e) => {
            if (e.target.closest('.redeem-reward')) {
                this.handleRewardRedemption(e.target.closest('.redeem-reward'));
            }
        });

        // Achievement clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('.achievement-card')) {
                this.showAchievementDetail(e.target.closest('.achievement-card'));
            }
        });
    }

    initializeRewards() {
        this.achievements = [
            {
                id: 'first-booking',
                title: 'First Timer',
                description: 'Book your first event',
                icon: 'fas fa-star',
                points: 100,
                requirement: 'bookings',
                target: 1
            },
            {
                id: 'frequent-booker',
                title: 'Frequent Booker',
                description: 'Book 5 events',
                icon: 'fas fa-calendar-check',
                points: 250,
                requirement: 'bookings',
                target: 5
            },
            {
                id: 'music-lover',
                title: 'Music Lover',
                description: 'Book 3 music events',
                icon: 'fas fa-music',
                points: 200,
                requirement: 'category',
                target: 3,
                category: 'music'
            },
            {
                id: 'sports-fan',
                title: 'Sports Fan',
                description: 'Book 3 sports events',
                icon: 'fas fa-football-ball',
                points: 200,
                requirement: 'category',
                target: 3,
                category: 'sports'
            },
            {
                id: 'early-bird',
                title: 'Early Bird',
                description: 'Book events 30 days in advance',
                icon: 'fas fa-clock',
                points: 150,
                requirement: 'early-booking',
                target: 3
            },
            {
                id: 'reviewer',
                title: 'Critic',
                description: 'Write 5 event reviews',
                icon: 'fas fa-pen',
                points: 300,
                requirement: 'reviews',
                target: 5
            },
            {
                id: 'social-butterfly',
                title: 'Social Butterfly',
                description: 'Share 10 events',
                icon: 'fas fa-share',
                points: 150,
                requirement: 'shares',
                target: 10
            },
            {
                id: 'vip-spender',
                title: 'VIP Spender',
                description: 'Spend $1000 on events',
                icon: 'fas fa-gem',
                points: 500,
                requirement: 'spending',
                target: 1000
            }
        ];

        this.availableRewards = [
            {
                id: 'discount-10',
                title: '10% Discount',
                description: '10% off your next booking',
                cost: 500,
                type: 'discount',
                value: 10,
                icon: 'fas fa-percent'
            },
            {
                id: 'discount-20',
                title: '20% Discount',
                description: '20% off your next booking',
                cost: 1000,
                type: 'discount',
                value: 20,
                icon: 'fas fa-percent'
            },
            {
                id: 'free-shipping',
                title: 'Free Service Fee',
                description: 'Waive service fee on next booking',
                cost: 300,
                type: 'fee-waiver',
                icon: 'fas fa-shipping-fast'
            },
            {
                id: 'priority-support',
                title: 'Priority Support',
                description: '24/7 priority customer support',
                cost: 750,
                type: 'service',
                duration: 30, // days
                icon: 'fas fa-headset'
            },
            {
                id: 'early-access',
                title: 'Early Access',
                description: 'Early access to new events',
                cost: 1500,
                type: 'access',
                duration: 90, // days
                icon: 'fas fa-key'
            },
            {
                id: 'vip-badge',
                title: 'VIP Badge',
                description: 'Special VIP badge on your profile',
                cost: 2000,
                type: 'cosmetic',
                permanent: true,
                icon: 'fas fa-crown'
            }
        ];
    }

    loadUserData() {
        if (!window.app.user) return;

        try {
            const loyaltyData = localStorage.getItem(`loyalty_${window.app.user.id}`);
            if (loyaltyData) {
                const data = JSON.parse(loyaltyData);
                this.userPoints = data.points || 0;
                this.userTier = data.tier || 'Bronze';
                this.userAchievements = data.achievements || [];
            }
        } catch (error) {
            console.error('Error loading loyalty data:', error);
        }

        this.updateDisplay();
        this.checkAchievements();
    }

    updateDisplay() {
        // Update points display
        const pointsElement = document.getElementById('userPoints');
        if (pointsElement) {
            pointsElement.textContent = this.userPoints.toLocaleString();
        }

        // Update tier display
        const tierElement = document.getElementById('userTier');
        if (tierElement) {
            tierElement.innerHTML = `<i class="fas fa-medal"></i><span>${this.userTier}</span>`;
        }

        // Update progress bar
        this.updateTierProgress();

        // Render achievements and rewards
        this.renderAchievements();
        this.renderRewards();
    }

    updateTierProgress() {
        const tiers = {
            'Bronze': { min: 0, max: 1000, next: 'Silver' },
            'Silver': { min: 1000, max: 2500, next: 'Gold' },
            'Gold': { min: 2500, max: 5000, next: 'Platinum' },
            'Platinum': { min: 5000, max: Infinity, next: null }
        };

        const currentTierInfo = tiers[this.userTier];
        const progressElement = document.getElementById('tierProgress');
        const pointsToNextElement = document.getElementById('pointsToNext');
        const nextTierElement = document.getElementById('nextTier');

        if (currentTierInfo && progressElement) {
            if (currentTierInfo.next) {
                const progress = ((this.userPoints - currentTierInfo.min) / (currentTierInfo.max - currentTierInfo.min)) * 100;
                const pointsNeeded = currentTierInfo.max - this.userPoints;
                
                progressElement.style.width = `${Math.min(progress, 100)}%`;
                
                if (pointsToNextElement) {
                    pointsToNextElement.textContent = pointsNeeded.toLocaleString();
                }
                if (nextTierElement) {
                    nextTierElement.textContent = currentTierInfo.next;
                }
            } else {
                // Platinum tier - max level
                progressElement.style.width = '100%';
                if (pointsToNextElement && nextTierElement) {
                    pointsToNextElement.parentElement.textContent = 'Maximum tier reached!';
                }
            }
        }
    }

    renderAchievements() {
        const container = document.getElementById('achievementsGrid');
        if (!container) return;

        container.innerHTML = this.achievements.map(achievement => {
            const isUnlocked = this.userAchievements.includes(achievement.id);
            const progress = this.getAchievementProgress(achievement);
            
            return `
                <div class="achievement-card ${isUnlocked ? 'unlocked' : ''}" data-achievement-id="${achievement.id}">
                    <div class="achievement-icon">
                        <i class="${achievement.icon}"></i>
                    </div>
                    <div class="achievement-title">${achievement.title}</div>
                    <div class="achievement-description">${achievement.description}</div>
                    <div class="achievement-progress">
                        ${isUnlocked ? 
                            '<span class="completed">✓ Completed</span>' : 
                            `<span class="progress-text">${progress.current}/${progress.target}</span>`
                        }
                    </div>
                    ${isUnlocked ? `<div class="achievement-points">+${achievement.points} points</div>` : ''}
                </div>
            `;
        }).join('');
    }

    renderRewards() {
        const container = document.getElementById('rewardsGrid');
        if (!container) return;

        container.innerHTML = this.availableRewards.map(reward => {
            const canAfford = this.userPoints >= reward.cost;
            
            return `
                <div class="reward-card ${canAfford ? 'affordable' : 'expensive'}">
                    <div class="reward-header">
                        <div class="reward-info">
                            <h4>${reward.title}</h4>
                            <p>${reward.description}</p>
                        </div>
                        <div class="reward-cost">${reward.cost} pts</div>
                    </div>
                    <div class="reward-actions">
                        <button class="btn ${canAfford ? 'btn-primary' : 'btn-secondary'} redeem-reward" 
                                data-reward-id="${reward.id}" 
                                ${canAfford ? '' : 'disabled'}>
                            <i class="${reward.icon}"></i>
                            ${canAfford ? 'Redeem' : 'Not Enough Points'}
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    getAchievementProgress(achievement) {
        if (!window.app.user) return { current: 0, target: achievement.target };

        let current = 0;

        switch (achievement.requirement) {
            case 'bookings':
                if (window.bookingManager) {
                    const bookings = window.bookingManager.getUserBookings(window.app.user.id);
                    current = bookings.filter(b => b.status === 'confirmed').length;
                }
                break;

            case 'category':
                if (window.bookingManager) {
                    const bookings = window.bookingManager.getUserBookings(window.app.user.id);
                    current = bookings.filter(b => 
                        b.status === 'confirmed' && 
                        b.eventCategory?.toLowerCase() === achievement.category
                    ).length;
                }
                break;

            case 'reviews':
                if (window.reviewsManager) {
                    current = window.reviewsManager.reviews.filter(r => 
                        r.userId === window.app.user.id
                    ).length;
                }
                break;

            case 'spending':
                if (window.bookingManager) {
                    const bookings = window.bookingManager.getUserBookings(window.app.user.id);
                    current = bookings
                        .filter(b => b.status === 'confirmed')
                        .reduce((total, b) => total + b.totalAmount, 0);
                }
                break;

            case 'early-booking':
                if (window.bookingManager) {
                    const bookings = window.bookingManager.getUserBookings(window.app.user.id);
                    current = bookings.filter(b => {
                        const bookingDate = new Date(b.bookingDate);
                        const eventDate = new Date(b.eventDate);
                        const daysDiff = (eventDate - bookingDate) / (1000 * 60 * 60 * 24);
                        return daysDiff >= 30;
                    }).length;
                }
                break;

            case 'shares':
                // This would be tracked when users share events
                const shareData = localStorage.getItem(`shares_${window.app.user.id}`);
                current = shareData ? JSON.parse(shareData).length : 0;
                break;
        }

        return { current, target: achievement.target };
    }

    checkAchievements() {
        let newAchievements = [];

        this.achievements.forEach(achievement => {
            if (!this.userAchievements.includes(achievement.id)) {
                const progress = this.getAchievementProgress(achievement);
                if (progress.current >= progress.target) {
                    this.unlockAchievement(achievement);
                    newAchievements.push(achievement);
                }
            }
        });

        if (newAchievements.length > 0) {
            this.showAchievementNotifications(newAchievements);
        }
    }

    unlockAchievement(achievement) {
        this.userAchievements.push(achievement.id);
        this.awardPoints(achievement.points, `Achievement: ${achievement.title}`);
        this.saveUserData();
    }

    showAchievementNotifications(achievements) {
        achievements.forEach((achievement, index) => {
            setTimeout(() => {
                window.app.showToast(
                    `🏆 Achievement Unlocked: ${achievement.title}! (+${achievement.points} points)`,
                    'success',
                    5000
                );
            }, index * 1000);
        });
    }

    awardPoints(points, reason = 'Activity') {
        this.userPoints += points;
        this.updateTier();
        this.saveUserData();
        this.updateDisplay();

        // Create notification
        if (window.notificationsManager) {
            window.notificationsManager.createNotification({
                type: 'points',
                title: 'Points Earned!',
                message: `You earned ${points} points for: ${reason}`,
                icon: 'fas fa-coins'
            });
        }
    }

    updateTier() {
        const oldTier = this.userTier;
        
        if (this.userPoints >= 5000) {
            this.userTier = 'Platinum';
        } else if (this.userPoints >= 2500) {
            this.userTier = 'Gold';
        } else if (this.userPoints >= 1000) {
            this.userTier = 'Silver';
        } else {
            this.userTier = 'Bronze';
        }

        if (oldTier !== this.userTier) {
            this.showTierUpgrade(oldTier, this.userTier);
        }
    }

    showTierUpgrade(oldTier, newTier) {
        window.app.showToast(
            `🎉 Tier Upgrade! You've reached ${newTier} tier!`,
            'success',
            7000
        );

        // Create notification
        if (window.notificationsManager) {
            window.notificationsManager.createNotification({
                type: 'tier-upgrade',
                title: 'Tier Upgrade!',
                message: `Congratulations! You've been promoted from ${oldTier} to ${newTier} tier.`,
                icon: 'fas fa-medal'
            });
        }
    }

    handleRewardRedemption(button) {
        const rewardId = button.dataset.rewardId;
        const reward = this.availableRewards.find(r => r.id === rewardId);

        if (!reward || this.userPoints < reward.cost) {
            window.app.showToast('Not enough points for this reward', 'error');
            return;
        }

        // Confirm redemption
        if (!confirm(`Redeem ${reward.title} for ${reward.cost} points?`)) {
            return;
        }

        // Deduct points
        this.userPoints -= reward.cost;
        this.saveUserData();
        this.updateDisplay();

        // Apply reward
        this.applyReward(reward);

        window.app.showToast(`${reward.title} redeemed successfully!`, 'success');
    }

    applyReward(reward) {
        const userRewards = this.getUserRewards();
        
        const rewardInstance = {
            id: window.app.generateId(),
            rewardId: reward.id,
            title: reward.title,
            type: reward.type,
            value: reward.value,
            redeemedAt: new Date().toISOString(),
            expiresAt: reward.duration ? 
                new Date(Date.now() + reward.duration * 24 * 60 * 60 * 1000).toISOString() : 
                null,
            used: false
        };

        userRewards.push(rewardInstance);
        localStorage.setItem(`rewards_${window.app.user.id}`, JSON.stringify(userRewards));

        // Create notification
        if (window.notificationsManager) {
            window.notificationsManager.createNotification({
                type: 'reward',
                title: 'Reward Redeemed!',
                message: `${reward.title} has been added to your account.`,
                icon: reward.icon
            });
        }
    }

    getUserRewards() {
        try {
            const rewards = localStorage.getItem(`rewards_${window.app.user.id}`);
            return rewards ? JSON.parse(rewards) : [];
        } catch (error) {
            console.error('Error loading user rewards:', error);
            return [];
        }
    }

    getActiveRewards() {
        const userRewards = this.getUserRewards();
        const now = new Date();

        return userRewards.filter(reward => {
            if (reward.used) return false;
            if (reward.expiresAt && new Date(reward.expiresAt) < now) return false;
            return true;
        });
    }

    useReward(rewardId) {
        const userRewards = this.getUserRewards();
        const reward = userRewards.find(r => r.id === rewardId);

        if (reward) {
            reward.used = true;
            reward.usedAt = new Date().toISOString();
            localStorage.setItem(`rewards_${window.app.user.id}`, JSON.stringify(userRewards));
        }
    }

    showAchievementDetail(card) {
        const achievementId = card.dataset.achievementId;
        const achievement = this.achievements.find(a => a.id === achievementId);
        
        if (!achievement) return;

        const isUnlocked = this.userAchievements.includes(achievement.id);
        const progress = this.getAchievementProgress(achievement);

        const modalContent = `
            <div class="achievement-detail">
                <div class="achievement-icon-large">
                    <i class="${achievement.icon}"></i>
                </div>
                <h3>${achievement.title}</h3>
                <p>${achievement.description}</p>
                <div class="achievement-progress-detail">
                    ${isUnlocked ? 
                        `<div class="completed-badge">✓ Completed</div>
                         <div class="points-earned">+${achievement.points} points earned</div>` :
                        `<div class="progress-bar">
                            <div class="progress-fill" style="width: ${(progress.current / progress.target) * 100}%"></div>
                         </div>
                         <div class="progress-text">${progress.current} / ${progress.target}</div>
                         <div class="points-reward">Reward: ${achievement.points} points</div>`
                    }
                </div>
            </div>
        `;

        // Create and show modal
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Achievement Details</h3>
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

    saveUserData() {
        if (!window.app.user) return;

        const loyaltyData = {
            points: this.userPoints,
            tier: this.userTier,
            achievements: this.userAchievements,
            lastUpdated: new Date().toISOString()
        };

        try {
            localStorage.setItem(`loyalty_${window.app.user.id}`, JSON.stringify(loyaltyData));
        } catch (error) {
            console.error('Error saving loyalty data:', error);
        }
    }

    // Public methods for other managers to award points
    onBookingComplete(booking) {
        let points = Math.floor(booking.totalAmount * 0.1); // 10% of spending as points
        this.awardPoints(points, 'Event Booking');
        this.checkAchievements();
    }

    onEventShare(eventId) {
        this.awardPoints(25, 'Event Share');
        
        // Track shares for achievements
        const shareData = this.getUserShares();
        shareData.push({
            eventId: eventId,
            sharedAt: new Date().toISOString()
        });
        localStorage.setItem(`shares_${window.app.user.id}`, JSON.stringify(shareData));
        
        this.checkAchievements();
    }

    onReviewSubmit() {
        this.awardPoints(50, 'Event Review');
        this.checkAchievements();
    }

    getUserShares() {
        try {
            const shares = localStorage.getItem(`shares_${window.app.user.id}`);
            return shares ? JSON.parse(shares) : [];
        } catch (error) {
            console.error('Error loading user shares:', error);
            return [];
        }
    }

    // Get user loyalty stats
    getLoyaltyStats() {
        return {
            points: this.userPoints,
            tier: this.userTier,
            achievementsUnlocked: this.userAchievements.length,
            totalAchievements: this.achievements.length,
            activeRewards: this.getActiveRewards().length
        };
    }
}

// Initialize loyalty manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.loyaltyManager = new LoyaltyManager();
});