document.addEventListener('DOMContentLoaded', () => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
        window.location.href = 'dashboard.html';
        return;
    }

    const form = document.getElementById('loginForm');
    const btnLogin = document.getElementById('btnLogin');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const matricula = document.getElementById('matricula').value.trim();
        const senha = document.getElementById('senha').value;

        if (!matricula || !senha) {
            showError('Por favor, preencha todos os campos');
            return;
        }

        try {
            btnLogin.classList.add('is-loading');
            btnLogin.disabled = true;
            hideError();

            const response = await api.login(matricula, senha);

            localStorage.setItem('accessToken', response.accessToken);
            localStorage.setItem('refreshToken', response.refreshToken);
            localStorage.setItem('user', JSON.stringify(response.user));

            window.location.href = 'dashboard.html';

        } catch (error) {
            showError(error.message || 'Erro ao fazer login. Verifique suas credenciais.');
            btnLogin.classList.remove('is-loading');
            btnLogin.disabled = false;
        }
    });

    function showError(message) {
        errorText.textContent = message;
        errorMessage.style.display = 'flex';
    }

    function hideError() {
        errorText.textContent = '';
        errorMessage.style.display = 'none';
    }
});
