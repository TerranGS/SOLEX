// Check authentication on load
window.addEventListener('DOMContentLoaded', async () => {
    const response = await fetch('api/auth.php?action=check');
    const data = await response.json();

    if (!data.logged_in) {
        window.location.href = 'login.html';
    } else {
        document.getElementById('admin-name').textContent = data.nombre || data.username;
        // Keep Session Alive (Heartbeat every 5 mins)
        setInterval(() => fetch('api/auth.php?action=check'), 5 * 60 * 1000);

        // Load visitor stats
        loadVisitorStats();
        setInterval(loadVisitorStats, 60000); // Update every minute

        // Update Peru time
        updatePeruTime();
        setInterval(updatePeruTime, 1000); // Update every second
    }
});

// Load visitor statistics
async function loadVisitorStats() {
    try {
        const response = await fetch('api/visitors.php?action=stats');
        const data = await response.json();

        if (data.success) {
            document.getElementById('stat-total-views').textContent = data.total_views.toLocaleString();
            document.getElementById('stat-unique-visitors').textContent = data.unique_visitors.toLocaleString();
            document.getElementById('stat-today-views').textContent = (data.today?.views || 0).toLocaleString();

            // Render countries
            const countriesList = document.getElementById('countries-list');
            if (countriesList && data.countries) {
                const countries = Object.entries(data.countries);
                if (countries.length === 0) {
                    countriesList.innerHTML = '<span class="text-slate-400 text-sm">Sin datos aún</span>';
                } else {
                    countriesList.innerHTML = countries.slice(0, 10).map(([code, info]) => `
                        <div class="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-lg border border-slate-100">
                            <span class="text-lg">${info.flag}</span>
                            <span class="text-xs font-bold text-slate-700">${info.name}</span>
                            <span class="px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded-full text-[10px] font-black">${info.count}</span>
                        </div>
                    `).join('');
                }
            }
        }
    } catch (e) {
        console.debug('Visitor stats unavailable');
    }
}

// Update Peru time display
function updatePeruTime() {
    const peruTime = new Date().toLocaleString('es-PE', {
        timeZone: 'America/Lima',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
    const elem = document.getElementById('stat-peru-time');
    if (elem) elem.textContent = peruTime;
}

// Navigation
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.content-section');

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const sectionId = link.dataset.section;

        // Update active nav
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        // Show section
        sections.forEach(s => s.classList.remove('active'));
        document.getElementById(`${sectionId}-section`).classList.add('active');
    });
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', async () => {
    await fetch('api/auth.php?action=logout', { method: 'POST' });
    window.location.href = 'login.html';
});

// Toast notification
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg z-50 ${type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white font-bold`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}
