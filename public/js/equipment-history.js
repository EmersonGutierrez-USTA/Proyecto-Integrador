document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'index.html';
        return;
    }
    
    const tableBody = document.getElementById('historyTableBody');
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    
    console.log("🔄 Cargando equipment-history...");
    
    // Load all devices
    function loadAllDevices() {
        const equipmentHistory = JSON.parse(localStorage.getItem('equipment-history') || '[]');
        
        console.log("📊 Equipment-history encontrado:", equipmentHistory);
        console.log("Número de dispositivos:", equipmentHistory.length);
        
        renderDevices(equipmentHistory);
    }
    
    function renderDevices(devices) {
        tableBody.innerHTML = '';
        
        if (devices.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="no-data">
                        No se encontraron dispositivos en el historial.
                        <br>
                        <small>Registre dispositivos en "Registrar dispositivo frecuente"</small>
                    </td>
                </tr>
            `;
            return;
        }
        
        devices.forEach(device => {
            const status = device.checkoutAt ? 'checked-out' : 'checked-in';
            const statusText = device.checkoutAt ? 'Salida Registrada' : 'Entrada Registrada';
            const statusClass = `status-${status}`;
            
            // 🔥 CORRECIÓN: Manejar owner como objeto o string
            const ownerName = getOwnerName(device.owner);
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${device.type || 'Dispositivo Frecuente'}</td>
                <td>${device.brand || 'Dispositivo Frecuente'}</td>
                <td>${device.model || device.name || 'N/A'}</td>
                <td>${ownerName}</td> <!-- 🔥 Aquí usamos la función corregida -->
                <td>${device.serial || ''}</td>
                <td>${device.checkinAt ? formatDate(device.checkinAt) : 'N/A'}</td>
                <td>${device.checkoutAt ? formatDate(device.checkoutAt) : '-'}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            `;
            tableBody.appendChild(row);
        });
        
        console.log("✅ Tabla renderizada con", devices.length, "dispositivos");
    }
    
    // 🔥 NUEVA FUNCIÓN: Manejar owner (objeto o string)
    function getOwnerName(owner) {
        if (!owner) return '';
        if (typeof owner === 'string') return owner;
        if (owner.name) return owner.name;
        return JSON.stringify(owner); // Fallback
    }
    
    function formatDate(dateString) {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('es-ES') + ' ' + date.toLocaleTimeString('es-ES');
        } catch (error) {
            return 'Fecha inválida';
        }
    }
    
    // Search functionality
    function searchDevices() {
        const searchTerm = searchInput.value.toLowerCase();
        const equipmentHistory = JSON.parse(localStorage.getItem('equipment-history') || '[]');
        
        const filteredDevices = equipmentHistory.filter(device => {
            const ownerName = getOwnerName(device.owner);
            return (
                (device.name || '').toLowerCase().includes(searchTerm) ||
                (device.serial || '').toLowerCase().includes(searchTerm) ||
                ownerName.toLowerCase().includes(searchTerm) ||
                (device.brand || '').toLowerCase().includes(searchTerm) ||
                (device.model || '').toLowerCase().includes(searchTerm) ||
                (device.type || '').toLowerCase().includes(searchTerm)
            );
        });
        
        renderDevices(filteredDevices);
    }
    
    // Event listeners
    if (searchBtn) {
        searchBtn.addEventListener('click', searchDevices);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                searchDevices();
            }
        });
    }
    
    // Load on page load
    loadAllDevices();
});

function goBack() {
    window.location.href = 'dashboard.html';
}