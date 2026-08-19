document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const errorBanner = document.getElementById('error-banner');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const username = document.getElementById('username')?.value;
            const password = document.getElementById('password')?.value;
            const submitBtn = loginForm.querySelector('button[type="submit"]');

            if (errorBanner) errorBanner.classList.add('hidden');

            if (submitBtn) {
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Verificando en SQLite...';
                submitBtn.disabled = true;

                try {
                    const response = await fetch('/login', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ username, password })
                    });

                    const resData = await response.json();

                    if (response.ok && resData.success) {
                        submitBtn.textContent = '¡Inicio Correcto!';
                        setTimeout(() => {
                            window.location.href = resData.redirect_url || '/dashboard';
                        }, 500);
                    } else {
                        if (errorBanner) {
                            errorBanner.textContent = resData.message || 'Credenciales incorrectas.';
                            errorBanner.classList.remove('hidden');
                        }
                        submitBtn.textContent = originalText;
                        submitBtn.disabled = false;
                    }
                } catch (err) {
                    console.error('Error de conexión:', err);
                    if (errorBanner) {
                        errorBanner.textContent = 'Error de conexión con el servidor Python.';
                        errorBanner.classList.remove('hidden');
                    }
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }
            }
        });
    }
});
