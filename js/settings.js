// Settings Manager
class SettingsManager {
    constructor() {
        this.settings = {};
        this.init();
    }

    init() {
        this.loadSettings();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Settings checkboxes
        document.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox' && e.target.closest('.settings-section')) {
                this.updateSetting(e.target.id, e.target.checked);
            }
        });

        // Change password button
        document.getElementById('changePasswordBtn')?.addEventListener('click', () => {
            this.showChangePasswordModal();
        });

        // Export data button
        document.getElementById('exportDataBtn')?.addEventListener('click', () => {
            this.exportUserData();
        });

        // Delete account button
        document.getElementById('deleteAccountBtn')?.addEventListener('click', () => {
            this.deleteAccount();
        });

        // Change password form
        const changePasswordForm = document.getElementById('changePasswordForm');
        changePasswordForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleChangePassword(e.target);
        });

        // Modal close buttons
        document.getElementById('closeChangePasswordModal')?.addEventListener('click', () => {
            window.app.hideModal('changePasswordModal');
        });
    }

    loadSettings() {
        if (!window.authManager?.isAuthenticated()) {
            return;
        }

        this.settings = this.getStoredSettings();

        // Apply settings to UI
        document.getElementById('emailNotifications').checked = this.settings.emailNotifications !== false;
        document.getElementById('eventReminders').checked = this.settings.eventReminders !== false;
        document.getElementById('promotionalEmails').checked = this.settings.promotionalEmails === true;
        document.getElementById('profileVisibility').checked = this.settings.profileVisibility !== false;
        document.getElementById('dataSharing').checked = this.settings.dataSharing === true;
    }

    updateSetting(settingKey, value) {
        this.settings[settingKey] = value;
        this.saveSettings();
        
        // Show feedback
        window.app.showToast('Setting updated', 'success');

        // Apply setting immediately if needed
        this.applySetting(settingKey, value);
    }

    applySetting(settingKey, value) {
        switch (settingKey) {
            case 'emailNotifications':
                // In a real app, this would update server-side notification preferences
                console.log('Email notifications:', value ? 'enabled' : 'disabled');
                break;
            case 'eventReminders':
                // Toggle event reminder notifications
                if (!value && window.notificationsManager) {
                    // Could disable reminder generation
                }
                break;
            case 'promotionalEmails':
                // Toggle promotional notifications
                break;
            case 'profileVisibility':
                // Update profile visibility
                break;
            case 'dataSharing':
                // Update data sharing preferences
                break;
        }
    }

    showChangePasswordModal() {
        window.app.showModal('changePasswordModal');
    }

    async handleChangePassword(form) {
        const formData = new FormData(form);
        const currentPassword = formData.get('currentPassword') || document.getElementById('currentPassword').value;
        const newPassword = formData.get('newPassword') || document.getElementById('newPassword').value;
        const confirmNewPassword = formData.get('confirmNewPassword') || document.getElementById('confirmNewPassword').value;

        // Clear previous errors
        this.clearFormErrors(form);

        // Validate form
        const errors = this.validateChangePasswordForm(currentPassword, newPassword, confirmNewPassword);
        if (errors.length > 0) {
            this.showFormErrors(form, errors);
            return;
        }

        try {
            // Simulate API call
            await this.simulateApiCall();

            // Verify current password
            const users = this.getStoredUsers();
            const user = users.find(u => u.id === window.app.user.id);

            if (!user || user.password !== currentPassword) {
                this.showFormErrors(form, [{ field: 'currentPassword', message: 'Current password is incorrect' }]);
                return;
            }

            // Update password
            user.password = newPassword;
            user.updatedAt = new Date().toISOString();
            localStorage.setItem('bookingTicketUsers', JSON.stringify(users));

            window.app.showToast('Password changed successfully!', 'success');
            window.app.hideModal('changePasswordModal');
            form.reset();

        } catch (error) {
            console.error('Password change error:', error);
            window.app.showToast('Failed to change password', 'error');
        }
    }

    validateChangePasswordForm(currentPassword, newPassword, confirmNewPassword) {
        const errors = [];

        if (!currentPassword) {
            errors.push({ field: 'currentPassword', message: 'Current password is required' });
        }

        if (!newPassword) {
            errors.push({ field: 'newPassword', message: 'New password is required' });
        } else if (newPassword.length < 6) {
            errors.push({ field: 'newPassword', message: 'New password must be at least 6 characters' });
        }

        if (!confirmNewPassword) {
            errors.push({ field: 'confirmNewPassword', message: 'Please confirm your new password' });
        } else if (newPassword !== confirmNewPassword) {
            errors.push({ field: 'confirmNewPassword', message: 'Passwords do not match' });
        }

        if (currentPassword === newPassword) {
            errors.push({ field: 'newPassword', message: 'New password must be different from current password' });
        }

        return errors;
    }

    showFormErrors(form, errors) {
        errors.forEach(error => {
            const field = document.getElementById(error.field);
            if (field) {
                field.classList.add('error');
                
                // Remove existing error message
                const existingError = field.parentNode.querySelector('.error-message');
                if (existingError) {
                    existingError.remove();
                }

                // Add new error message
                const errorElement = document.createElement('div');
                errorElement.className = 'error-message';
                errorElement.textContent = error.message;
                field.parentNode.appendChild(errorElement);
            }
        });
    }

    clearFormErrors(form) {
        // Remove error classes
        form.querySelectorAll('.error').forEach(field => {
            field.classList.remove('error');
        });

        // Remove error messages
        form.querySelectorAll('.error-message').forEach(error => {
            error.remove();
        });
    }

    exportUserData() {
        if (window.profileManager) {
            window.profileManager.exportUserData();
        } else {
            window.app.showToast('Export feature not available', 'error');
        }
    }

    deleteAccount() {
        if (window.profileManager) {
            window.profileManager.deleteAccount();
        } else {
            window.app.showToast('Delete account feature not available', 'error');
        }
    }

    getStoredSettings() {
        try {
            const settings = localStorage.getItem('bookingTicketSettings');
            const allSettings = settings ? JSON.parse(settings) : {};
            
            // Return current user's settings
            return window.app.user ? 
                allSettings[window.app.user.id] || {} : 
                {};
        } catch (error) {
            console.error('Error parsing stored settings:', error);
            return {};
        }
    }

    saveSettings() {
        try {
            // Get all settings from storage
            const allSettings = JSON.parse(localStorage.getItem('bookingTicketSettings') || '{}');
            
            // Update current user's settings
            if (window.app.user) {
                allSettings[window.app.user.id] = this.settings;
                localStorage.setItem('bookingTicketSettings', JSON.stringify(allSettings));
            }
        } catch (error) {
            console.error('Error saving settings:', error);
        }
    }

    getStoredUsers() {
        try {
            const users = localStorage.getItem('bookingTicketUsers');
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('Error parsing stored users:', error);
            return [];
        }
    }

    async simulateApiCall() {
        return new Promise(resolve => {
            setTimeout(resolve, 500 + Math.random() * 1000);
        });
    }

    // Reset all settings to default
    resetToDefaults() {
        if (!confirm('Are you sure you want to reset all settings to default values?')) {
            return;
        }

        this.settings = {
            emailNotifications: true,
            eventReminders: true,
            promotionalEmails: false,
            profileVisibility: true,
            dataSharing: false
        };

        this.saveSettings();
        this.loadSettings();
        
        window.app.showToast('Settings reset to defaults', 'success');
    }

    // Import settings from file
    importSettings(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedSettings = JSON.parse(e.target.result);
                
                // Validate imported settings
                if (this.validateImportedSettings(importedSettings)) {
                    this.settings = { ...this.settings, ...importedSettings };
                    this.saveSettings();
                    this.loadSettings();
                    window.app.showToast('Settings imported successfully', 'success');
                } else {
                    window.app.showToast('Invalid settings file', 'error');
                }
            } catch (error) {
                console.error('Settings import error:', error);
                window.app.showToast('Failed to import settings', 'error');
            }
        };
        reader.readAsText(file);
    }

    validateImportedSettings(settings) {
        const validKeys = [
            'emailNotifications',
            'eventReminders', 
            'promotionalEmails',
            'profileVisibility',
            'dataSharing'
        ];

        return Object.keys(settings).every(key => 
            validKeys.includes(key) && typeof settings[key] === 'boolean'
        );
    }

    // Export settings to file
    exportSettings() {
        const dataStr = JSON.stringify(this.settings, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `bookingticket-settings-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        window.app.showToast('Settings exported successfully', 'success');
    }

    // Get notification preferences for other managers to use
    getNotificationPreferences() {
        return {
            emailNotifications: this.settings.emailNotifications !== false,
            eventReminders: this.settings.eventReminders !== false,
            promotionalEmails: this.settings.promotionalEmails === true
        };
    }

    // Check if user has enabled a specific notification type
    isNotificationEnabled(type) {
        const preferences = this.getNotificationPreferences();
        return preferences[type] || false;
    }
}

// Initialize settings manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.settingsManager = new SettingsManager();
});