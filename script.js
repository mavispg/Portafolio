const canvas = document.getElementById('canvas-bg');
const ctx = canvas.getContext('2d');

let particlesArray = [];
const numberOfParticles = 80;

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    init();
});

class Particle {
    constructor(x, y, directX, directY, size, color) {
        this.x = x;
        this.y = y;
        this.directX = directX;
        this.directY = directY;
        this.size = size;
        this.color = color;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
        ctx.fillStyle = this.color;
        ctx.fill();
    }

    update() {
        if (this.x > canvas.width || this.x < 0) this.directX = -this.directX;
        if (this.y > canvas.height || this.y < 0) this.directY = -this.directY;

        this.x += this.directX;
        this.y += this.directY;
        this.draw();
    }
}

function init() {
    particlesArray = [];
    for (let i = 0; i < numberOfParticles; i++) {
        let size = (Math.random() * 2) + 1;
        let x = (Math.random() * ((innerWidth - size * 2) - (size * 2)) + size * 2);
        let y = (Math.random() * ((innerHeight - size * 2) - (size * 2)) + size * 2);
        let directX = (Math.random() * 1) - 0.5;
        let directY = (Math.random() * 1) - 0.5;
        let color = Math.random() > 0.5 ? 'rgba(14, 165, 233, 0.3)' : 'rgba(139, 92, 246, 0.3)';
        particlesArray.push(new Particle(x, y, directX, directY, size, color));
    }
}

function connect() {
    for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
            let distance = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x)) + 
                           ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
            if (distance < (canvas.width / 7) * (canvas.height / 7)) {
                ctx.strokeStyle = 'rgba(14, 165, 233, 0.05)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                ctx.stroke();
            }
        }
    }
}

function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = 0; i < particlesArray.length; i++) particlesArray[i].update();
    connect();
}

init();
animate();

// --- SUPABASE INTEGRATION ---

const SUPABASE_URL = 'https://qqqgokyunixflzcqvxrh.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxcWdva3l1bml4Zmx6Y3F2eHJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4MzE0MTYsImV4cCI6MjA5MTQwNzQxNn0.GoeO3GdDgVpt8Aft3CAFZTcQcucn13J8x4UzAl2axlg';

// Solución al conflicto de nombres: usamos la instancia 'supabase' global y creamos 'sbClient'
const sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// --- FRONTEND LOGIC ---
document.addEventListener('DOMContentLoaded', () => {

    // 1. Session Persistence
    let isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

    // Toast function
    window.showToast = function(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if(!container) return;
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = type === 'success' 
            ? '<svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" width="20" height="20" color="#10b981"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg>'
            : '<svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" width="20" height="20" color="#ef4444"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>';
            
        toast.innerHTML = `${icon} <span>${message}</span>`;
        container.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    };

    // 2. Auth Logic
    const loginModal = document.getElementById('login-modal');
    const loginBtnUI = document.getElementById('login-btn');
    const authText = document.getElementById('auth-text');
    const loginForm = document.getElementById('login-form');

    function updateAuthStateUI() {
        if (isLoggedIn) {
            document.body.classList.add('admin-mode');
            authText.textContent = 'Cerrar Sesión';
        } else {
            document.body.classList.remove('admin-mode');
            authText.textContent = 'Iniciar Sesión';
        }
    }

    updateAuthStateUI(); // Initial check

    loginBtnUI.addEventListener('click', () => {
        if (isLoggedIn) {
            isLoggedIn = false;
            localStorage.setItem('isLoggedIn', 'false');
            updateAuthStateUI();
            showToast('Sesión cerrada con éxito', 'success');
        } else {
            loginModal.classList.add('active');
        }
    });

    document.querySelector('.close-modal').addEventListener('click', () => loginModal.classList.remove('active'));
    loginModal.addEventListener('click', (e) => { if (e.target === loginModal) loginModal.classList.remove('active'); });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const u = document.getElementById('username').value;
        const p = document.getElementById('password').value;
        
        if (u === 'R03405A' && p === 'R03405A') {
            isLoggedIn = true;
            localStorage.setItem('isLoggedIn', 'true');
            updateAuthStateUI();
            loginModal.classList.remove('active');
            loginForm.reset();
            showToast('¡Bienvenido al sistema!', 'success');
        } else {
            showToast('Usuario o contraseña incorrectos.', 'error');
            document.getElementById('password').value = '';
        }
    });

    // 3. SPA Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.querySelectorAll('.section-view').forEach(sec => sec.style.display = 'none');
            const targetId = btn.getAttribute('data-target');
            if(document.getElementById(targetId)) document.getElementById(targetId).style.display = targetId === 'inicio' ? 'flex' : 'block';
        });
    });

    // 4. Accordion Logic
    document.querySelectorAll('.accordion-header').forEach(button => {
        button.addEventListener('click', () => {
            const accordionItem = button.parentElement;
            accordionItem.classList.toggle('active');
        });
    });

    // 5. SUPABASE FILE LOGIC
    async function fetchFiles() {
        const { data, error } = await sbClient.from('archivos').select('*').order('creado_en', { ascending: true });
        if (error) {
            console.error('Error fetching files:', error);
            return [];
        }
        return data;
    }

    async function renderAllWeeks() {
        const allFiles = await fetchFiles();
        document.querySelectorAll('.accordion-item').forEach(item => {
            const weekNum = parseInt(item.getAttribute('data-week'));
            const container = item.querySelector('.file-list-container');
            const filesForThisWeek = allFiles.filter(f => f.semana === weekNum);
            
            if (filesForThisWeek.length === 0) {
                container.innerHTML = `<p class="empty-state">No hay trabajos subidos en esta semana.</p>`;
            } else {
                let html = '';
                filesForThisWeek.forEach(f => {
                    html += `
                    <div class="file-item">
                        <div class="file-info" onclick="openPreview('${f.url}', '${f.nombre}')">
                            <svg class="file-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                            <span>${f.nombre}</span>
                        </div>
                        <div class="file-actions">
                            <a class="action-btn download-btn" href="${f.url}?download" target="_blank" title="Descargar">
                                <svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" width="20" height="20"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                            </a>
                            <button class="action-btn delete-btn btn-admin-only" onclick="deleteFile('${f.id}', '${f.nombre}', ${weekNum})" title="Eliminar">
                                <svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" width="20" height="20"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                            </button>
                        </div>
                    </div>`;
                });
                container.innerHTML = html;
            }
        });
    }

    window.deleteFile = async (id, nombre, week) => {
        // Se eliminó la confirmación para que sea directo
        // Delete from table
        const { error: tableError } = await sbClient.from('archivos').delete().eq('id', id);
        if (tableError) {
            showToast('Error al eliminar datos', 'error');
            return;
        }

        // Delete from Storage
        await sbClient.storage.from('portafolio').remove([nombre]);
        
        showToast('Archivo eliminado', 'success');
        renderAllWeeks();
    };

    // --- PREVIEW SYSTEM ---
    const previewModal = document.getElementById('preview-modal');
    const previewBody = document.getElementById('preview-body');
    const previewFilename = document.getElementById('preview-filename');

    window.openPreview = (url, name) => {
        previewFilename.textContent = name;
        previewBody.innerHTML = '';
        
        const ext = name.split('.').pop().toLowerCase();

        if (['jpg', 'jpeg', 'png', 'svg', 'webp'].includes(ext)) {
            previewBody.innerHTML = `<img src="${url}" alt="${name}">`;
        } else if (ext === 'pdf') {
            previewBody.innerHTML = `<iframe src="${url}"></iframe>`;
        } else {
            previewBody.innerHTML = `
                <div style="text-align: center; color: #1e293b; padding: 2rem;">
                    <svg style="width: 80px; height: 80px; margin-bottom: 1rem;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    <h3>Vista previa no disponible</h3>
                    <p>Los archivos .${ext} deben ser descargados para su visualización.</p>
                </div>`;
        }
        
        previewModal.classList.add('active');
    };

    document.querySelector('.close-preview').addEventListener('click', () => previewModal.classList.remove('active'));
    previewModal.addEventListener('click', (e) => { if (e.target === previewModal) previewModal.classList.remove('active'); });

    // --- UPLOAD SYSTEM ---
    document.querySelectorAll('.accordion-item').forEach(item => {
        const week = parseInt(item.getAttribute('data-week'));
        const unit = parseInt(item.closest('.unidad-container').id.replace('unidad', ''));
        const uploadArea = item.querySelector('.upload-area');
        const fileInput = item.querySelector('.file-input');

        const handleUpload = async (file) => {
            if(!isLoggedIn) return;
            showToast('Subiendo archivo...', 'success');

            // Limpiar el nombre del archivo (quitar espacios y caracteres raros)
            const cleanName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');
            const fileName = `${Date.now()}_${cleanName}`;

            const { data: storageData, error: storageError } = await sbClient.storage
                .from('portafolio')
                .upload(fileName, file, {
                    cacheControl: '3600',
                    upsert: true // Evita errores si el archivo ya existe
                });

            if (storageError) {
                console.error('Error de Storage:', storageError);
                showToast(`Error de Storage: ${storageError.message || 'Error desconocido'}`, 'error');
                return;
            }

            const { data: urlData } = sbClient.storage.from('portafolio').getPublicUrl(fileName);
            const publicUrl = urlData.publicUrl;

            const { error: tableError } = await sbClient.from('archivos').insert([
                { 
                    nombre: file.name, 
                    semana: week, 
                    unidad: unit, 
                    url: publicUrl,
                    tipo: file.type 
                }
            ]);

            if (tableError) {
                console.error('Error de Tabla:', tableError);
                showToast(`Error al registrar datos: ${tableError.message}`, 'error');
                return;
            }

            showToast('¡Archivo subido con éxito!', 'success');
            renderAllWeeks();
        };

        uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.classList.add('dragover'); });
        uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            if (e.dataTransfer.files.length) handleUpload(e.dataTransfer.files[0]);
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length) handleUpload(e.target.files[0]);
        });
    });

    renderAllWeeks();
});
