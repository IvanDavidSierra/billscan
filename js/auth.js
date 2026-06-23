document.addEventListener('DOMContentLoaded', () => {
    // Referencias a los formularios
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    // --- MANEJO DE REGISTRO ---
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const errorContainer = document.getElementById('authError');
            const submitBtn = registerForm.querySelector('button[type="submit"]');

            try {
                // Estado de carga
                submitBtn.disabled = true;
                submitBtn.textContent = 'Creando cuenta...';
                if(errorContainer) errorContainer.classList.add('d-none');

                const data = await fetchAPI('/auth/register', {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                });

                // Si se registró exitosamente, procedemos a hacer auto-login
                alert("Cuenta creada exitosamente. Iniciando sesión...");
                const loginData = await fetchAPI('/auth/login', {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                });

                // Guardar token y redirigir
                localStorage.setItem('billscan_token', loginData.access_token);
                localStorage.setItem('billscan_user', JSON.stringify(loginData.user));
                window.location.href = 'dashboard.html';

            } catch (error) {
                if(errorContainer) {
                    errorContainer.textContent = error.message;
                    errorContainer.classList.remove('d-none');
                } else {
                    alert(error.message);
                }
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Crear Cuenta';
            }
        });
    }

    // --- MANEJO DE LOGIN ---
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const errorContainer = document.getElementById('authError');
            const submitBtn = loginForm.querySelector('button[type="submit"]');

            try {
                // Estado de carga
                submitBtn.disabled = true;
                submitBtn.textContent = 'Iniciando sesión...';
                if(errorContainer) errorContainer.classList.add('d-none');

                const data = await fetchAPI('/auth/login', {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                });

                // Guardar token y redirigir
                localStorage.setItem('billscan_token', data.access_token);
                localStorage.setItem('billscan_user', JSON.stringify(data.user));
                window.location.href = 'dashboard.html';

            } catch (error) {
                if(errorContainer) {
                    errorContainer.textContent = error.message;
                    errorContainer.classList.remove('d-none');
                } else {
                    alert(error.message);
                }
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Iniciar Sesión';
            }
        });
    }
});
