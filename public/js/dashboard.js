document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = '/index.html';
        return;
    }
    
    // Handle logout
    const logoutBtn = document.getElementById('logoutBtn');
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('username');
        window.location.href = '/index.html';
    });
    
    // Handle dashboard card clicks
    const dashboardCards = document.querySelectorAll('.dashboard-card');
    dashboardCards.forEach(card => {
        card.addEventListener('click', function() {
            const action = this.dataset.action;
            
            switch(action) {
                case 'register-laptop-entry':
                    window.location.href = '/laptop-entry.html';
                    break;
                case 'register-laptop-exit':
                    window.location.href = '/laptop-exit.html';
                    break;
                case 'register-frequent-device':  // ✅ NUEVO - para registrar dispositivos frecuentes
                    window.location.href = '/frequent-entry.html';
                    break;
                case 'register-frequent-exit':    // ✅ NUEVO - para salida de dispositivos frecuentes
                    window.location.href = '/frequent-exit.html';
                    break;
                case 'register-phone':
                    alert('Funcionalidad de registro de celular en desarrollo');
                    break;
                case 'register-medical':
                    window.location.href = '/medical-entry.html';
                    break;
                case 'medical-devices':
                    window.location.href = '/frequent-entry.html'; // ✅ Redirige a la página de registro
                    break;
                case 'equipment-history':
                    window.location.href = '/equipment-history.html';
                    break;
                default:
                    console.warn('Acción no reconocida:', action);
            }
        });
    });
});