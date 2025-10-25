document.addEventListener('DOMContentLoaded', () => {
    // Security check
    if (!currentUser || currentUser.role !== 'professor') {
        window.location.href = 'index.html';
        return;
    }

    // --- Element Selection ---
    const mainContent = document.getElementById('main-content');
    const userNameDisplay = document.getElementById('user-name');
    userNameDisplay.textContent = currentUser.name;

    const navProfQr = document.getElementById('nav-prof-qr');
    const navClasses = document.getElementById('nav-classes');
    const navCreateClass = document.getElementById('nav-create-class');
    const navEvaluation = document.getElementById('nav-evaluation');
    const qrModal = document.getElementById('qr-modal');

    let html5QrCode = null;

    // --- Helper Functions ---
    const setActive = (element) => {
        document.querySelectorAll('.top-nav-link').forEach(link => link.classList.remove('active'));
        if (element) element.classList.add('active');
    };

    const stopScanner = () => {
        if (html5QrCode && html5QrCode.isScanning) {
            html5QrCode.stop().catch(err => console.warn("Scanner stop failed", err));
            html5QrCode = null;
        }
    };

    const renderContent = (content) => {
        stopScanner();
        mainContent.innerHTML = content;
        lucide.createIcons();
    };

    // --- View Rendering Functions ---

    const renderProfessorQR = () => {
        setActive(navProfQr);
        const content = `
            <h1 class="page-header">My Professor QR Code</h1>
            <div class="card content-card">
                <div id="professor-qr-container" class="qr-container"></div>
                <p class="card-subtitle">Students can scan this for your contact or other information.</p>
            </div>
        `;
        renderContent(content);
        new QRCode(document.getElementById('professor-qr-container'), { text: `PROFESSOR_ID:${currentUser.username}`, width: 256, height: 256 });
    };

    const renderClasses = async () => {
        setActive(navClasses);
        const content = `<h1 class="page-header">My Classes</h1><div id="class-list" class="class-grid"></div>`;
        renderContent(content);

        const classContainer = document.getElementById('class-list');
        classContainer.innerHTML = `<p>Loading classes...</p>`;

        try {
            // API CALL: Fetch classes for the current professor
            const response = await fetch(`${API_URL}classes/professor/${currentUser.id}`);
            const result = await response.json();

            if (result.success && result.data.length > 0) {
                classContainer.innerHTML = result.data.map(cls => `
                    <div class="class-card">
                        <div class="class-card-header">
                            <i data-lucide="book-open-check"></i>
                        </div>
                        <h3 class="class-card-title">${cls.className}</h3>
                        <p class="class-card-code">${cls.classCode}</p>
                        <div class="class-card-actions">
                            <button class="btn-secondary btn-sm"><i data-lucide="users"></i> Roster</button>
                            <button class="btn-primary btn-sm"><i data-lucide="scan-line"></i> Attendance</button>
                        </div>
                    </div>
                `).join('');
            } else {
                classContainer.innerHTML = `<div class="card"><p>You haven't created any classes yet.</p></div>`;
            }
        } catch (error) {
            classContainer.innerHTML = `<div class="card"><p>Failed to load classes. Please check server connection.</p></div>`;
        }
        lucide.createIcons();
    };

    const renderCreateClassOptions = () => {
        setActive(navCreateClass);
        const content = `
            <h1 class="page-header">Add a Class</h1>
            <div class="options-grid">
                <div id="show-new-class-form" class="option-card">
                    <h3>Create a New Class</h3>
                    <p>Set up a brand new class schedule from scratch.</p>
                    <button class="btn-primary"><i data-lucide="plus"></i> Create New</button>
                </div>
                <div id="show-existing-class-form" class="option-card">
                    <h3>Add from Existing</h3>
                    <p>Enroll students into a pre-existing class section.</p>
                     <button class="btn-secondary"><i data-lucide="search"></i> Find Existing</button>
                </div>
            </div>
        `;
        renderContent(content);
    };

    const renderNewClassForm = () => {
        const content = `
            <h1 class="page-header">Create New Class</h1>
            <div class="card max-w-2xl mx-auto">
                <form id="create-class-form">
                    <div class="form-grid">
                        <div class="form-group">
                            <label for="className" class="form-label">Class Name</label>
                            <input type="text" id="className" name="className" class="form-input" required placeholder="e.g., Introduction to Programming">
                        </div>
                        <div class="form-group">
                            <label for="classCode" class="form-label">Class Code / Section</label>
                            <input type="text" id="classCode" name="classCode" class="form-input" required placeholder="e.g., BSCS-101A">
                        </div>
                    </div>
                    <div class="form-actions">
                        <button type="button" id="back-to-options" class="btn-secondary">Back</button>
                        <button type="submit" class="btn-primary"><i data-lucide="plus-circle"></i> Create Class</button>
                    </div>
                </form>
            </div>
        `;
        renderContent(content);
    };

    const renderEvaluation = () => {
        setActive(navEvaluation);
        const content = `
            <h1 class="page-header">Create Evaluation Form</h1>
            <div class="card max-w-2xl mx-auto">
                <form id="eval-form">
                     <div class="form-group">
                        <label for="evaluationTitle" class="form-label">Evaluation Title</label>
                        <input type="text" id="evaluationTitle" name="evaluationTitle" class="form-input" required placeholder="e.g., Midterm Course Feedback">
                    </div>
                    <div class="form-group">
                        <label for="evaluationLink" class="form-label">Evaluation Link (Google Forms, etc.)</label>
                        <input type="url" id="evaluationLink" name="evaluationLink" class="form-input" required placeholder="https://forms.gle/...">
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn-primary"><i data-lucide="send"></i> Generate & Save</button>
                    </div>
                </form>
            </div>
        `;
        renderContent(content);
    };

    // --- Event Listeners ---
    navProfQr.addEventListener('click', (e) => { e.preventDefault(); renderProfessorQR(); });
    navClasses.addEventListener('click', (e) => { e.preventDefault(); renderClasses(); });
    navCreateClass.addEventListener('click', (e) => { e.preventDefault(); renderCreateClassOptions(); });
    navEvaluation.addEventListener('click', (e) => { e.preventDefault(); renderEvaluation(); });

    mainContent.addEventListener('click', e => {
        if (e.target.closest('#show-new-class-form')) {
            renderNewClassForm();
        }
        if (e.target.closest('#show-existing-class-form')) {
            showNotification('This feature is under development.', 'info');
        }
        if (e.target.closest('#back-to-options')) {
            renderCreateClassOptions();
        }
    });

    mainContent.addEventListener('submit', async e => {
        e.preventDefault();

        // API CALL: Create a new class
        if (e.target.id === 'create-class-form') {
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());
            data.professorId = currentUser.id; // Associate class with current professor

            try {
                const response = await fetch(`${API_URL}classes`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                const result = await response.json();
                if (result.success) {
                    showNotification('Class created successfully!', 'success');
                    renderClasses(); // Refresh class list
                } else {
                    showNotification(result.message || 'Failed to create class.', 'error');
                }
            } catch (error) {
                showNotification('Server connection error.', 'error');
            }
        }

        // API CALL: Create an evaluation and then show QR
        if (e.target.id === 'eval-form') {
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());
            data.professorId = currentUser.id; // Associate evaluation with professor

            try {
                const response = await fetch(`${API_URL}evaluations`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                const result = await response.json();
                if (result.success) {
                    const qrContainer = document.getElementById('qr-modal-container');
                    const qrTitle = document.getElementById('qr-modal-title');

                    qrContainer.innerHTML = '';
                    new QRCode(qrContainer, { text: data.evaluationLink, width: 256, height: 256 });
                    qrTitle.textContent = data.evaluationTitle;

                    qrModal.classList.add('active');
                    showNotification('Evaluation saved and QR generated!', 'success');
                } else {
                    showNotification(result.message || 'Failed to save evaluation.', 'error');
                }
            } catch(error) {
                showNotification('Server connection error.', 'error');
            }
        }
    });

    // --- Modal Closing Logic ---
    if (qrModal) {
        const closeQrBtn = document.getElementById('close-qr-modal');
        qrModal.addEventListener('click', e => {
            if (e.target === qrModal) qrModal.classList.remove('active');
        });
        if(closeQrBtn) {
            closeQrBtn.addEventListener('click', () => qrModal.classList.remove('active'));
        }
    }

    // --- Initial Load ---
    renderProfessorQR();
});

