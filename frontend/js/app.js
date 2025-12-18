document.addEventListener('DOMContentLoaded', async () => {
    const accessToken = localStorage.getItem('accessToken');
    const user = JSON.parse(localStorage.getItem('user'));

    // Verificar se está autenticado
    if (!accessToken || !user) {
        window.location.href = 'index.html';
        return;
    }

    // Preencher dados do usuário
    document.getElementById('userName').textContent = user.nome;
    document.getElementById('userNameWelcome').textContent = user.nome;
    document.getElementById('userMatricula').textContent = user.matricula;
    document.getElementById('userCargo').textContent = user.cargo || 'Não informado';
    document.getElementById('userNivelAcesso').textContent = user.nivel_acesso.toUpperCase();

    // Logout
    document.getElementById('btnLogout').addEventListener('click', async () => {
        try {
            await api.logout(accessToken);
        } catch (error) {
            console.error('Erro ao fazer logout:', error);
        } finally {
            // Limpar localStorage
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            
            // Redirecionar para login
            window.location.href = 'index.html';
        }
    });

    // Validar token periodicamente (opcional)
    try {
        const userData = await api.getMe(accessToken);
        console.log('Usuário validado:', userData);
    } catch (error) {
        console.error('Token inválido:', error);
        // Token expirado, fazer logout
        localStorage.clear();
        window.location.href = 'index.html';
    }
});
