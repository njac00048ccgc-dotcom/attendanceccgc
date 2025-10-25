document.addEventListener('DOMContentLoaded', () => {
    if (!currentUser || currentUser.role !== 'student') {
        window.location.href = 'index.html';
        return;
    }

    const mainContent = document.getElementById('main-content');
    const navStudentQr = document.getElementById('nav-student-qr');
    const navEvaluations = document.getElementById('nav-evaluations');

    const setActive = (element) => {
        document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
        element.classList.add('active');
    };

    const renderContent = (title, content) => {
        mainContent.innerHTML = `<h1 class="text-3xl font-bold text-slate-800 mb-8">${title}</h1>${content}`;
        lucide.createIcons();
    };

    const renderStudentQR = () => {
        setActive(navStudentQr);
        const content = `
            <div class="bg-white p-8 rounded-2xl shadow-lg text-center max-w-sm mx-auto">
                <div id="student-qr-container" class="flex justify-center p-4 bg-white border rounded-lg w-64 h-64 mx-auto"></div>
                <p class="text-slate-600 mt-4">Present this to your professor for attendance.</p>
            </div>`;
        renderContent('My Attendance QR Code', content);
        new QRCode(document.getElementById('student-qr-container'), { text: currentUser.username, width: 240, height: 240, colorDark: "#16a34a", colorLight: "#ffffff" });
    };

    const renderEvaluations = async () => {
        setActive(navEvaluations);
        try {
            // Fetch evaluations for the student's specific program and section
            const response = await fetch(`${API_URL}evaluations?program=${currentUser.program}&section=${currentUser.section}`);
            const evaluations = await response.json();

            // Also fetch general evaluations sent by admin (no program/section)
            const adminEvalResponse = await fetch(`${API_URL}evaluations?program=&section=`);
            const adminEvals = await adminEvalResponse.json();

            const allEvals = [...evaluations, ...adminEvals];

            const evalHTML = allEvals.length > 0 ? allEvals.map(e =>
                `<a href="${e.evaluationLink}" target="_blank" class="block bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition hover:scale-105">
                    <p class="font-bold text-blue-700 text-lg">New Evaluation Available</p>
                    <p class="text-slate-500">From: ${e.createdBy}</p>
                </a>`
            ).join('') : '<p class="text-slate-500">No evaluations are available for you at this time.</p>';
            renderContent('Available Evaluations', `<div class="space-y-4">${evalHTML}</div>`);

        } catch (e) {
            renderContent('Available Evaluations', '<p class="text-red-500">Could not load evaluations from the server.</p>');
        }
    };

    // --- Event Listeners ---
    navStudentQr.addEventListener('click', (e) => { e.preventDefault(); renderStudentQR(); });
    navEvaluations.addEventListener('click', (e) => { e.preventDefault(); renderEvaluations(); });

    // Initial Load
    renderStudentQR();
});
