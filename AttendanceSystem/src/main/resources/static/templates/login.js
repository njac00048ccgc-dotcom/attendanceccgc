document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const API_URL = 'http://localhost:8080/api/';

        try {
            const response = await fetch(`${API_URL}login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const result = await response.json();

            if (result.success) {
                // --- MODIFICATION START ---
                // Find the student's department to get the theme color
                const studentDept = departments.find(d => d.name === result.user.department);
                if (studentDept) {
                    result.user.themeColor = studentDept.color; // Add the color to the user object
                }
                // --- MODIFICATION END ---

                sessionStorage.setItem('aesUser', JSON.stringify(result.user));

                // Redirect based on role
                switch (result.user.role) {
                    case 'admin':
                        window.location.href = 'admin.html';
                        break;
                    case 'professor':
                        window.location.href = 'professor.html';
                        break;
                    case 'student':
                        // The user object now contains the themeColor for student.html to use
                        window.location.href = 'student.html';
                        break;
                    default:
                        showNotification('Unknown user role.', 'error');
                }
            }else {
                showNotification(result.message || 'Invalid credentials.', 'error');
            }
        } catch (error) {
            showNotification('Server connection failed. Is the backend running?', 'error');
        }
    });
});

// This is needed for the login page as it doesn't include shared.js
function showNotification(message, type = 'error') {
    const container = document.getElementById('notification-container');
    const colors = { success: 'bg-green-500', error: 'bg-red-500' };
    const notif = document.createElement('div');
    notif.className = `${colors[type]} p-4 rounded-lg text-white shadow-lg transition-all duration-300 transform translate-x-full opacity-0`;
    notif.textContent = message;
    container.appendChild(notif);
    setTimeout(() => notif.classList.remove('translate-x-full', 'opacity-0'), 10);
    setTimeout(() => {
        notif.classList.add('translate-x-full', 'opacity-0');
        setTimeout(() => notif.remove(), 300);
    }, 3000);
}
