// Testimonials Module

// Load on start
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('testimonials-grid')) {
        loadTestimonials();
    }
});

async function loadTestimonials() {
    const grid = document.getElementById('testimonials-grid');
    if (!grid) return;
    grid.innerHTML = '<div class="text-center w-full col-span-3 py-8 text-slate-400"><i class="fa-solid fa-spinner fa-spin"></i> Cargando...</div>';

    try {
        const response = await fetch('api/testimonials.php?action=list');
        const result = await response.json();

        if (result.success) {
            renderTestimonials(result.data);
        } else {
            grid.innerHTML = `<div class="text-center w-full text-red-500">Error: ${result.error}</div>`;
        }
    } catch (error) {
        grid.innerHTML = `<div class="text-center w-full text-red-500">Error de conexión</div>`;
    }
}

function renderTestimonials(testimonials) {
    const grid = document.getElementById('testimonials-grid');

    if (testimonials.length === 0) {
        grid.innerHTML = '<div class="text-center w-full col-span-3 text-slate-400">No hay testimonios registrados</div>';
        return;
    }

    grid.innerHTML = testimonials.map(t => `
        <div class="testimonial-card relative group">
            <div class="absolute top-4 right-4 hidden group-hover:flex gap-2">
                <button onclick='editTestimonial(${JSON.stringify(t).replace(/'/g, "&apos;")})' class="btn-edit text-xs">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button onclick="deleteTestimonial(${t.id})" class="btn-danger text-xs">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
            
            <div class="flex items-center gap-4 mb-4">
                <img src="${t.foto.startsWith('assets/') ? '../' + t.foto : t.foto}" alt="${t.nombre}" class="w-12 h-12 rounded-full object-cover">
                <div>
                    <h4 class="font-bold text-slate-900">${t.nombre}</h4>
                    <p class="text-xs text-emerald-500 font-bold uppercase">${t.ubicacion}</p>
                </div>
            </div>
            
            <p class="text-slate-600 text-sm italic mb-4">"${t.testimonio}"</p>
            
            <div class="flex text-yellow-400 text-sm">
                ${Array(parseInt(t.calificacion)).fill('<i class="fa-solid fa-star"></i>').join('')}
            </div>
        </div>
    `).join('');
}

// Modal
const testModal = document.getElementById('testimonial-modal');
const testForm = document.getElementById('testimonial-form');

function openTestimonialModal(test = null) {
    testForm.reset();

    if (test) {
        document.getElementById('test-id').value = test.id;
        document.getElementById('test-nombre').value = test.nombre;
        document.getElementById('test-ubicacion').value = test.ubicacion;
        document.getElementById('test-foto').value = test.foto;
        document.getElementById('test-testimonio').value = test.testimonio;
        document.getElementById('test-calificacion').value = test.calificacion;
    }

    testModal.classList.add('active');
    testForm.dataset.mode = test ? 'edit' : 'create';
}

function closeTestimonialModal() {
    testModal.classList.remove('active');
}

function editTestimonial(test) {
    openTestimonialModal(test);
}

testForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const mode = testForm.dataset.mode;
    const action = mode === 'edit' ? 'update' : 'create';
    const method = mode === 'edit' ? 'PUT' : 'POST';

    const data = {
        id: document.getElementById('test-id').value,
        nombre: document.getElementById('test-nombre').value,
        ubicacion: document.getElementById('test-ubicacion').value,
        foto: document.getElementById('test-foto').value,
        testimonio: document.getElementById('test-testimonio').value,
        calificacion: document.getElementById('test-calificacion').value
    };

    try {
        const response = await fetch(`api/testimonials.php?action=${action}`, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            showToast('Testimonio guardado');
            closeTestimonialModal();
            loadTestimonials();
        } else {
            showToast(result.error || 'Error al guardar', 'error');
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
});

async function deleteTestimonial(id) {
    if (!confirm('¿Estás seguro de eliminar este testimonio?')) return;

    try {
        const response = await fetch('api/testimonials.php?action=delete', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });

        if ((await response.json()).success) {
            showToast('Testimonio eliminado');
            loadTestimonials();
        }
    } catch (error) {
        showToast('Error de conexión', 'error');
    }
}
