const API = 'http://127.0.0.1:8000/api';

async function apiCall(endpoint, options = {}) {
    let token = localStorage.getItem('access_token');

    const makeRequest = async (currentToken) => {
        const res = await fetch(API + endpoint, {
            method: options.method || 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...(currentToken && { 'Authorization': `Bearer ${currentToken}` })
            },
            body: options.body ? JSON.stringify(options.body) : null
        });

        if (res.status === 401 && localStorage.getItem('refresh_token')) {
            // Try to refresh token
            try {
                const refreshRes = await fetch(API + '/auth/token/refresh/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refresh: localStorage.getItem('refresh_token') })
                });
                const data = await refreshRes.json();
                if (refreshRes.ok) {
                    localStorage.setItem('access_token', data.access);
                    // Retry original request
                    return makeRequest(data.access);
                } else {
                    throw new Error('Refresh failed');
                }
            } catch {
                localStorage.clear();
                location.href = 'login.html';
            }
        }

        const data = await res.json();
        if (!res.ok) throw data;
        return data;
    };

    return makeRequest(token);
}

// Save tokens after login
function saveTokens(refresh, access) {
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('access_token', access);
}

function showAlert(msg, type = 'danger') {
    const div = document.createElement('div');
    div.className = `alert alert-${type} alert-dismissible position-fixed top-0 end-0 m-4`;
    div.style.zIndex = '9999';
    div.innerHTML = `${msg}<button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 5000);
}