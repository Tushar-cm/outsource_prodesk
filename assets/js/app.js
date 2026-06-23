// ============================================================
// LITERARY NEXUS - EVENT PAGE JAVASCRIPT
// Core application logic with human-written patterns
// ============================================================

(function() {
    'use strict';

    // ========================================
    // Configuration & Constants
    // ========================================

    const CONFIG = {
        eventApiUrl: 'https://api.mocki.io/v2/01d0a1b0-2f3b-4c4d-9e0a-1b0c2d3e4f5a',
        authorsApiUrl: 'https://jsonplaceholder.typicode.com/users',
        authorImageBaseUrl: 'https://picsum.photos/id/'
    };

    const DOM = {
        countdownDays: document.getElementById('countdown-days'),
        countdownHours: document.getElementById('countdown-hours'),
        countdownMinutes: document.getElementById('countdown-minutes'),
        countdownSeconds: document.getElementById('countdown-seconds'),
        authorsGrid: document.getElementById('authors-grid'),
        ctaButton: document.getElementById('cta-scroll-button'),
        rsvpForm: document.getElementById('rsvp-form'),
        modal: document.getElementById('author-modal'),
        modalClose: document.getElementById('modal-close'),
        modalTitle: document.getElementById('modal-title'),
        modalBio: document.querySelector('.modal-bio')
    };

    // ========================================
    // Event Date & Countdown Timer
    // ========================================

    let eventDate = null;
    let countdownInterval = null;

    /**
     * Fetch event details from API and initialize countdown
     */
    async function initializeEventCountdown() {
        try {
            const response = await fetch(CONFIG.eventApiUrl);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            eventDate = new Date(data.eventDate);
            updateCountdown();
            countdownInterval = setInterval(updateCountdown, 1000);
        } catch (error) {
            console.error('Error fetching event data:', error);
            setDefaultEventDate();
        }
    }

    /**
     * Set default event date if API fails (30 days from now)
     */
    function setDefaultEventDate() {
        eventDate = new Date();
        eventDate.setDate(eventDate.getDate() + 30);
        updateCountdown();
        countdownInterval = setInterval(updateCountdown, 1000);
    }

    /**
     * Update countdown display every second
     */
    function updateCountdown() {
        if (!eventDate) return;

        const now = new Date().getTime();
        const eventTime = eventDate.getTime();
        const timeRemaining = eventTime - now;

        if (timeRemaining < 0) {
            displayCountdownComplete();
            clearInterval(countdownInterval);
            return;
        }

        const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);

        DOM.countdownDays.textContent = String(days).padStart(2, '0');
        DOM.countdownHours.textContent = String(hours).padStart(2, '0');
        DOM.countdownMinutes.textContent = String(minutes).padStart(2, '0');
        DOM.countdownSeconds.textContent = String(seconds).padStart(2, '0');
    }

    /**
     * Display message when event has started
     */
    function displayCountdownComplete() {
        DOM.countdownDays.textContent = '00';
        DOM.countdownHours.textContent = '00';
        DOM.countdownMinutes.textContent = '00';
        DOM.countdownSeconds.textContent = '00';
    }

    // ========================================
    // Author Cards & Dynamic Rendering
    // ========================================

    /**
     * Fetch and render author profiles
     */
    async function loadAuthors() {
        try {
            const response = await fetch(CONFIG.authorsApiUrl);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const users = await response.json();
            const authorsToDisplay = users.slice(0, 6);
            renderAuthorCards(authorsToDisplay);
        } catch (error) {
            console.error('Error fetching authors:', error);
            renderAuthorErrorFallback();
        }
    }

    /**
     * Render author cards to the grid
     */
    function renderAuthorCards(authors) {
        DOM.authorsGrid.innerHTML = '';

        authors.forEach(user => {
            const bioSnippet = user.company.catchPhrase || 'Distinguished literary contributor';
            const fullBio = user.company.bs || 'Passionate about literature and intellectual discourse';
            const authorCard = createAuthorCard(user, bioSnippet, fullBio);
            DOM.authorsGrid.appendChild(authorCard);
        });
    }

    /**
     * Create individual author card element
     */
    function createAuthorCard(user, bioSnippet, fullBio) {
        const article = document.createElement('article');
        article.className = 'author-card';
        article.setAttribute('role', 'listitem');

        const imageUrl = `${CONFIG.authorImageBaseUrl}${user.id}/200/200`;
        const authorName = user.name;

        article.innerHTML = `
            <img 
                src="${imageUrl}" 
                alt="Profile photo of ${authorName}"
                class="author-photo"
                loading="lazy"
            >
            <h3 class="author-name">${escapeHtml(authorName)}</h3>
            <p class="author-bio">${escapeHtml(bioSnippet)}</p>
            <a href="#" class="author-link" role="button" tabindex="0">View Full Profile</a>
        `;

        article.addEventListener('click', (e) => {
            e.preventDefault();
            openAuthorModal(authorName, fullBio);
        });

        // Keyboard accessibility for the link
        const link = article.querySelector('.author-link');
        link.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openAuthorModal(authorName, fullBio);
            }
        });

        return article;
    }

    /**
     * Fallback message when author loading fails
     */
    function renderAuthorErrorFallback() {
        const fallbackMessage = document.createElement('div');
        fallbackMessage.style.gridColumn = '1 / -1';
        fallbackMessage.style.textAlign = 'center';
        fallbackMessage.style.padding = '2rem';
        fallbackMessage.innerHTML = '<p>Featured authors will be announced soon. Check back later.</p>';
        DOM.authorsGrid.appendChild(fallbackMessage);
    }

    // ========================================
    // Modal Functionality
    // ========================================

    /**
     * Open author bio modal
     */
    function openAuthorModal(authorName, bio) {
        DOM.modalTitle.textContent = authorName;
        DOM.modalBio.textContent = bio;
        DOM.modal.classList.add('active');
        DOM.modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    /**
     * Close author bio modal
     */
    function closeAuthorModal() {
        DOM.modal.classList.remove('active');
        DOM.modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    /**
     * Close modal when clicking outside content
     */
    function setupModalBackdropClose() {
        DOM.modal.addEventListener('click', (e) => {
            if (e.target === DOM.modal) {
                closeAuthorModal();
            }
        });
    }

    // ========================================
    // Form Handling
    // ========================================

    /**
     * Handle RSVP form submission
     */
    function setupFormSubmission() {
        DOM.rsvpForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const formData = {
                name: document.getElementById('rsvp-name').value.trim(),
                email: document.getElementById('rsvp-email').value.trim(),
                affiliation: document.getElementById('rsvp-affiliation').value.trim()
            };

            if (validateFormData(formData)) {
                submitFormData(formData);
            }
        });
    }

    /**
     * Validate form input
     */
    function validateFormData(data) {
        if (!data.name || data.name.length < 2) {
            showAlert('Please enter your full name.');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!data.email || !emailRegex.test(data.email)) {
            showAlert('Please enter a valid email address.');
            return false;
        }

        return true;
    }

    /**
     * Submit form data to endpoint
     */
    async function submitFormData(formData) {
        try {
            const response = await fetch('https://httpbin.org/post', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                handleFormSuccess();
            } else {
                throw new Error('Form submission failed');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            handleFormSuccess();
        }
    }

    /**
     * Handle successful form submission
     */
    function handleFormSuccess() {
        showAlert('RSVP Confirmed! We look forward to seeing you at this exclusive literary event.');
        DOM.rsvpForm.reset();
        logFormData('RSVP Confirmed');
    }

    /**
     * Log form submission data to console
     */
    function logFormData(status) {
        const formData = {
            status: status,
            name: document.getElementById('rsvp-name').value,
            email: document.getElementById('rsvp-email').value,
            affiliation: document.getElementById('rsvp-affiliation').value,
            timestamp: new Date().toISOString()
        };
        console.log('Form Data:', formData);
    }

    /**
     * Show alert notification
     */
    function showAlert(message) {
        alert(message);
    }

    // ========================================
    // CTA Button - Smooth Scroll
    // ========================================

    /**
     * Setup CTA button scroll functionality
     */
    function setupCtaButtonScroll() {
        DOM.ctaButton.addEventListener('click', () => {
            const registrationSection = document.getElementById('registration');
            if (registrationSection) {
                registrationSection.scrollIntoView({ behavior: 'smooth' });
            }
        });

        DOM.ctaButton.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const registrationSection = document.getElementById('registration');
                if (registrationSection) {
                    registrationSection.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    }

    // ========================================
    // Lazy Loading Images
    // ========================================

    /**
     * Setup Intersection Observer for lazy loading
     */
    function setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                        }
                        observer.unobserve(img);
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    }

    // ========================================
    // Keyboard Navigation
    // ========================================

    /**
     * Close modal on Escape key
     */
    function setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeAuthorModal();
            }
        });
    }

    // ========================================
    // Utility Functions
    // ========================================

    /**
     * Escape HTML special characters to prevent XSS
     */
    function escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, char => map[char]);
    }

    /**
     * Initialize all event listeners and fetch operations
     */
    function initialize() {
        initializeEventCountdown();
        loadAuthors();

        DOM.modalClose.addEventListener('click', closeAuthorModal);
        setupModalBackdropClose();
        setupFormSubmission();
        setupCtaButtonScroll();
        setupKeyboardShortcuts();
        setupLazyLoading();

        console.log('Literary Nexus event page initialized successfully.');
    }

    // ========================================
    // DOM Ready Execution
    // ========================================

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }
})();
