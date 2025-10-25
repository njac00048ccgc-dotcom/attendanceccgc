document.addEventListener('DOMContentLoaded', () => {
    // Check for user on page load
    if (!currentUser || currentUser.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    const mainContent = document.getElementById('main-content');
    const navDashboard = document.getElementById('nav-dashboard');
    const navAddUser = document.getElementById('nav-add-user');
    const navEvaluation = document.getElementById('nav-evaluation');
    const navReports = document.getElementById('nav-reports');
    const qrModal = document.getElementById('qr-modal');
    const editUserModal = document.getElementById('edit-user-modal');

    let currentAdminReportLogs = [];

    const setActive = (element) => {
        document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
        element.classList.add('active');
    };

    const renderContent = (title, content) => {
        mainContent.innerHTML = `<h1 class="text-3xl font-bold text-slate-800 mb-8">${title}</h1>${content}`;
        lucide.createIcons();
    };

    const exportAdminCsv = (filename, rows) => {
        if (!rows || rows.length === 0) {
            showNotification('No data to export.', 'error');
            return;
        }
        const headers = ['Student Name', 'Program', 'Section', 'Status', 'Timestamp'];
        const csvContent = [
            headers.join(','),
            ...rows.map(row => [
                `"${row.studentName}"`,
                `"${row.studentProgram}"`,
                `"${row.studentSection}"`,
                `"${row.status}"`,
                `"${new Date(row.timestamp).toLocaleString()}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${filename}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const fetchAdminReportLogs = async (classId) => {
        const logDiv = document.getElementById('admin-report-log');
        if (!classId) {
            logDiv.innerHTML = '<p class="text-slate-500">Select a class to see attendance logs.</p>';
            currentAdminReportLogs = [];
            return;
        }
        logDiv.innerHTML = '<p>Loading logs...</p>';
        try {
            const response = await fetch(`${API_URL}attendance/logs/${classId}`);
            if (!response.ok) throw new Error('Failed to fetch logs');
            const logs = (await response.json()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            currentAdminReportLogs = logs;

            if (logs.length > 0) {
                logDiv.innerHTML = logs.map(log => {
                    const dateTime = new Date(log.timestamp).toLocaleString();
                    return `<div class="p-2 border-b"><strong>${log.studentName}</strong> (${log.status})<span class="text-sm float-right">${dateTime}</span></div>`;
                }).join('');
            } else {
                logDiv.innerHTML = '<p class="text-slate-500">No attendance records for this class.</p>';
            }
        } catch (e) {
            logDiv.innerHTML = '<p class="text-red-500">Error loading logs.</p>';
        }
    };

    const renderReports = async () => {
        setActive(navReports);
        let classOptionsHTML = '';
        try {
            // NOTE: This assumes a new API endpoint to get all classes with professor info
            const response = await fetch(`${API_URL}classes/all`);
            if (!response.ok) throw new Error('Failed to fetch classes');
            const classes = await response.json();
            classOptionsHTML = classes.map(c => `<option value="${c.id}">${c.className} - (Prof. ${c.professorName})</option>`).join('');
        } catch (e) {
            classOptionsHTML = '<option value="" disabled>Could not load classes</option>';
        }

        const content = `
            <div class="bg-white p-8 rounded-2xl shadow-lg max-w-4xl mx-auto">
                <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <h2 class="text-2xl font-bold">Generate Class Report</h2>
                    <button id="export-admin-csv-btn" class="btn-success px-5 py-2 rounded-lg font-semibold flex items-center gap-2"><i data-lucide="download" class="w-4 h-4"></i>Export to CSV</button>
                </div>
                <div class="mb-4">
                    <label for="class-selector" class="block text-sm font-medium text-slate-700 mb-1">Select a Class</label>
                    <select id="class-selector" class="w-full p-2 border rounded-lg">
                        <option value="">-- Please select a class --</option>
                        ${classOptionsHTML}
                    </select>
                </div>
                <div id="admin-report-log" class="mt-4 min-h-[24rem] overflow-y-auto border rounded-lg p-4 bg-slate-50">
                    <p class="text-slate-500">Select a class to see attendance logs.</p>
                </div>
            </div>`;
        renderContent('Attendance Reports', content);
    };

    const renderDashboard = async () => {
        setActive(navDashboard);
        try {
            const response = await fetch(`${API_URL}users`);
            const users = await response.json();
            const userListHTML = users.map(user =>
                `<div class="bg-white p-4 rounded-xl shadow-md flex items-center justify-between transition hover:shadow-lg hover:scale-105">
                    <div>
                        <p class="font-bold text-slate-900">${user.name}</p>
                        <p class="text-sm text-slate-500">${user.username} | <span class="capitalize font-semibold">${user.role}</span></p>
                    </div>
                    <div class="flex gap-2">
                        <button class="view-qr-btn p-2 text-slate-600 hover:text-blue-600" data-username="${user.username}"><i data-lucide="qr-code"></i></button>
                        <button class="edit-user-btn p-2 text-slate-600 hover:text-green-600" data-username="${user.username}"><i data-lucide="edit"></i></button>
                    </div>
                </div>`
            ).join('');
            renderContent('User Dashboard', `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${userListHTML}</div>`);
        } catch (e) {
            showNotification('Failed to fetch users from server.', 'error');
        }
    };

    const renderAddUser = () => {
        setActive(navAddUser);
        const formHTML = `
            <div class="bg-white p-8 rounded-2xl shadow-lg max-w-lg mx-auto">
                <form id="add-user-form" class="space-y-4">
                    <select id="role" name="role" required><option value="">Select Role...</option><option value="student">Student</option><option value="professor">Professor</option></select>
                    <input type="text" name="username" placeholder="Student/Employee ID" required>
                    <input type="text" name="name" placeholder="Full Name" required>
                    <input type="password" name="password" placeholder="Temporary Password" required>
                    <input type="email" name="email" placeholder="Email Address" required>
                    <input type="text" name="contact" placeholder="Contact Number" required>
                    <select name="sex" required><option value="">Select Sex...</option><option value="Male">Male</option><option value="Female">Female</option></select>
                    <div id="student-fields" class="hidden space-y-4">
                        <select name="program"><option value="">Select a Program</option><option value="BSCOMSCI">BSCS</option><option value="BSENTEP">BS Entrep</option><option value="BSPUBAD">BSBA</option><option value="BAPOLSCI">BA PolSci</option></select>
                        <input type="text" name="section" placeholder="Section (e.g., 1-1)">
                    </div>
                    <div id="professor-fields" class="hidden space-y-4">
                        <select name="department"><option value="">Select a Department</option><option value="DEPCOMSCI">Dept. of CS</option><option value="DEPENTREP">Dept. of Entrep</option><option value="DEPTPUBAD">Dept. of BA</option><option value="DEPPOLSCI">Dept. of PolSci</option></select>
                    </div>
                    <button type="submit" class="w-full py-3 px-4 rounded-lg text-white font-semibold btn-success transition transform hover:scale-105 shadow-lg">Create New User</button>
                </form>
            </div>`;
        renderContent('Add New User', formHTML);
    };

    const renderEvaluation = () => {
        setActive(navEvaluation);
        const formHTML = `
            <div class="bg-white p-8 rounded-2xl shadow-lg max-w-lg mx-auto">
                <form id="eval-form" class="space-y-4">
                     <input type="url" name="evaluationLink" placeholder="Evaluation Google Form Link" required>
                     <input type="text" name="targetProgram" placeholder="Target Program (e.g., BSCOMSCI) (Optional)">
                     <input type="text" name="targetSection" placeholder="Target Section (e.g., 1-1) (Optional)">
                     <button type="submit" class="w-full py-3 px-4 rounded-lg text-white font-semibold btn-secondary transition transform hover:scale-105 shadow-lg">Generate & Send Evaluation</button>
                </form>
            </div>`;
        renderContent('Send Evaluation', formHTML);
    };

    // ... (rest of the existing functions like openEditModal)

    // --- Event Listeners ---
    navDashboard.addEventListener('click', (e) => { e.preventDefault(); renderDashboard(); });
    navAddUser.addEventListener('click', (e) => { e.preventDefault(); renderAddUser(); });
    navEvaluation.addEventListener('click', (e) => { e.preventDefault(); renderEvaluation(); });
    navReports.addEventListener('click', (e) => { e.preventDefault(); renderReports(); });

    document.addEventListener('change', e => {
        if (e.target.id === 'role') {
            const role = e.target.value;
            document.getElementById('student-fields').classList.toggle('hidden', role !== 'student');
            document.getElementById('professor-fields').classList.toggle('hidden', role !== 'professor');
        }
        if (e.target.id === 'class-selector') {
            fetchAdminReportLogs(e.target.value);
        }
    });

    // ... (rest of the existing event listeners like 'submit' and 'click' for modals)

    mainContent.addEventListener('click', e => {
        // ... (existing button handlers for view-qr-btn and edit-user-btn)

        const adminExportBtn = e.target.closest('#export-admin-csv-btn');
        if (adminExportBtn) {
            const selector = document.getElementById('class-selector');
            const className = selector.options[selector.selectedIndex].text.split(' - ')[0].replace(/\s+/g, '_');
            if (selector.value) {
                exportAdminCsv(`report_${className}`, currentAdminReportLogs);
            } else {
                showNotification('Please select a class first.', 'error');
            }
        }
    });

    // Initial Load
    renderDashboard();
});