// Visitor Tracking Script
// Include this in index.html to track page visits

(function () {
    // Track visit on page load
    const trackVisit = async () => {
        try {
            await fetch('admin/api/visitors.php?action=track', {
                method: 'GET',
                cache: 'no-cache'
            });
        } catch (e) {
            // Silent fail - don't affect user experience
            console.debug('Visitor tracking unavailable');
        }
    };

    // Track on page load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', trackVisit);
    } else {
        trackVisit();
    }
})();
