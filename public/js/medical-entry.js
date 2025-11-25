document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = '/index.html';
        return;
    }
    
    const form = document.getElementById('medicalEntryForm');
    const photoInput = document.getElementById('photo');
    const photoPreview = document.getElementById('photoPreview');
    
    // Handle photo preview
    photoInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                photoPreview.innerHTML = `<img src="${e.target.result}" style="max-width: 100px; max-height: 100px; border-radius: 50%;" alt="Preview">`;
            };
            reader.readAsDataURL(file);
        }
    });
    
    // Handle form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData();
        formData.append('serial', document.getElementById('serial').value);
        formData.append('brand', document.getElementById('brand').value);
        formData.append('model', document.getElementById('model').value);
        formData.append('ownerName', document.getElementById('ownerName').value);
        formData.append('ownerId', document.getElementById('provider').value); // Using provider as ownerId for medical devices
        formData.append('photo', photoInput.files[0]);
        
        try {
            const response = await fetch('/api/medicaldevices/checkin', {
                method: 'POST',
                body: formData
            });
            
            if (response.ok) {
                alert('Entrada de equipo biomédico registrada exitosamente');
                form.reset();
                photoPreview.innerHTML = `<div class="person-avatar">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="currentColor"/>
                    </svg>
                </div>`;
            } else {
                const error = await response.json();
                alert('Error al registrar la entrada: ' + (error.message || 'Error desconocido'));
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error al conectar con el servidor');
        }
    });
});

function goBack() {
    window.location.href = '/dashboard.html';
}