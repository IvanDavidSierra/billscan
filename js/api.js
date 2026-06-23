const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Función centralizada para realizar peticiones a la API.
 * Inyecta automáticamente el JWT si existe en localStorage.
 */
async function fetchAPI(endpoint, options = {}) {
    const token = localStorage.getItem('billscan_token');
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json();

        if (!response.ok) {
            // Manejar token expirado o inválido
            if (response.status === 401 && !endpoint.includes('/auth/login')) {
                console.warn("Sesión expirada o token inválido.");
                localStorage.removeItem('billscan_token');
                localStorage.removeItem('billscan_user');
                window.location.href = '../pages/login.html';
            }
            throw new Error(data.error || 'Error en la petición al servidor');
        }

        return data;
    } catch (error) {
        console.error("Fetch API Error:", error);
        throw error;
    }
}

/**
 * Función para cerrar sesión.
 */
function logout() {
    localStorage.removeItem('billscan_token');
    localStorage.removeItem('billscan_user');
    window.location.href = '../index.html';
}
