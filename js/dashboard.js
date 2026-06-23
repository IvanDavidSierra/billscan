document.addEventListener('DOMContentLoaded', async () => {
    // 1. VERIFICACIÓN DE SESIÓN
    const token = localStorage.getItem('billscan_token');
    if (!token && !window.location.pathname.includes('login') && !window.location.pathname.includes('register')) {
        window.location.href = 'login.html';
        return;
    }

    // 2. POBLAR DATOS DEL USUARIO
    const userStr = localStorage.getItem('billscan_user');
    if (userStr) {
        const user = JSON.parse(userStr);
        const nameElements = document.querySelectorAll('.user-name-display');
        const planElements = document.querySelectorAll('.user-plan-display');
        
        // Asumiendo que el email antes del @ es el nombre por defecto
        const defaultName = user.email ? user.email.split('@')[0] : 'Usuario';
        
        // En los HTML actuales dice "Carlos Pérez", lo reemplazaremos dinámicamente si tienen la clase o ajustamos los selectores
        // Para no romper la UI estática anterior, buscaremos el div que dice "Carlos Pérez"
        const userNameDivs = document.querySelectorAll('div.fw-bold.text-primary-custom[style*="font-size: 0.9rem"]');
        userNameDivs.forEach(el => el.textContent = defaultName);

        const planDivs = document.querySelectorAll('div.text-muted[style*="font-size: 0.75rem"]');
        planDivs.forEach(el => el.textContent = `Plan ${user.plan_suscripcion || 'Free'}`);
    }

    // 3. CARGAR DATOS DEL BACKEND (Facturas)
    try {
        const bills = await fetchAPI('/bills/');
        
        // Calcular KPIs para el Dashboard
        if (document.getElementById('totalGastoKPI')) {
            const totalGasto = bills.reduce((acc, b) => acc + b.monto, 0);
            document.getElementById('totalGastoKPI').textContent = `$${totalGasto.toLocaleString('es-CO')}`;
        }
        if (document.getElementById('serviciosActivosKPI')) {
            // Contar servicios únicos
            const servicios = new Set(bills.map(b => b.nombre_servicio));
            document.getElementById('serviciosActivosKPI').textContent = servicios.size;
        }

        // Si estamos en servicios.html, poblar tabla
        const billsTableBody = document.getElementById('billsTableBody');
        if (billsTableBody) {
            billsTableBody.innerHTML = ''; // Limpiar placeholders
            if(bills.length === 0) {
                billsTableBody.innerHTML = '<tr><td colspan="7" class="text-center py-4">No hay facturas sincronizadas aún.</td></tr>';
            } else {
                bills.forEach(bill => {
                    const row = `
                        <tr>
                            <td>
                                <div class="d-flex align-items-center gap-3">
                                    <div class="bg-light p-2 rounded"><i class="bi bi-receipt text-primary"></i></div>
                                    <span class="fw-bold text-primary-custom">${bill.nombre_servicio}</span>
                                </div>
                            </td>
                            <td class="text-muted small">General</td>
                            <td class="text-muted small">Variable</td>
                            <td class="text-muted small">${new Date(bill.fecha_emision).toLocaleDateString()}</td>
                            <td class="fw-bold">$${bill.monto.toLocaleString('es-CO')}</td>
                            <td><span class="badge bg-success-light text-success">${bill.estado}</span></td>
                            <td><button class="btn btn-sm btn-light"><i class="bi bi-three-dots"></i></button></td>
                        </tr>
                    `;
                    billsTableBody.innerHTML += row;
                });
            }
        }

    } catch (e) {
        console.error("Error cargando facturas", e);
    }

    // 4. CARGAR ANOMALÍAS (Alertas)
    try {
        const data = await fetchAPI('/bills/anomalies');
        const alertsContainer = document.getElementById('alertsContainer');
        const anomalies = data.anomalies || [];
        
        if (document.getElementById('badgeAlertasCount')) {
            document.getElementById('badgeAlertasCount').textContent = anomalies.length;
        }

        if (alertsContainer) {
            alertsContainer.innerHTML = '';
            if (anomalies.length === 0) {
                alertsContainer.innerHTML = '<p class="text-muted small p-3 text-center">Todo se ve normal. No se encontraron anomalías recientes.</p>';
            } else {
                anomalies.forEach(anomaly => {
                    alertsContainer.innerHTML += `
                        <div class="alert-item alert-warning">
                            <button class="btn-dismiss"><i class="bi bi-x"></i></button>
                            <div class="d-flex gap-3">
                                <i class="bi bi-graph-up-arrow text-warning mt-1"></i>
                                <div>
                                    <h6 class="fw-bold mb-1 text-dark" style="font-size:0.9rem;">Monto Atípico: ${anomaly.nombre_servicio}</h6>
                                    <p class="text-muted small mb-0">${anomaly.mensaje}</p>
                                </div>
                            </div>
                        </div>
                    `;
                });
                attachDismissEvents(); // Re-adjuntar eventos a los nuevos botones
            }
        }
    } catch (e) {
        console.error("Error cargando anomalías", e);
    }

    // 5. SINCRONIZAR CORREOS
    const btnSync = document.getElementById('btnSync');
    if (btnSync) {
        btnSync.addEventListener('click', async () => {
            const originalText = btnSync.innerHTML;
            try {
                btnSync.disabled = true;
                btnSync.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Sincronizando...';
                
                const response = await fetchAPI('/bills/sync', { method: 'POST' });
                // En un sistema real usaríamos websockets o polling para saber cuándo termina. 
                // Aquí simularemos una espera de 6 segundos y recargaremos.
                setTimeout(() => {
                    window.location.reload();
                }, 6000);
                
            } catch (error) {
                alert("Error al sincronizar: " + error.message);
                btnSync.disabled = false;
                btnSync.innerHTML = originalText;
            }
        });
    }

    // Dismiss alerts functionality original
    function attachDismissEvents() {
        const dismissBtns = document.querySelectorAll('.btn-dismiss');
        dismissBtns.forEach(btn => {
            // remover listener anterior si existe para evitar duplicados (simplificado)
            btn.onclick = (e) => {
                const alertItem = e.target.closest('.alert-item');
                if(alertItem) {
                    alertItem.style.transition = 'opacity 0.3s ease';
                    alertItem.style.opacity = '0';
                    setTimeout(() => {
                        alertItem.style.display = 'none';
                    }, 300);
                }
            };
        });
    }
    attachDismissEvents();

    // Chart.js (dejamos los datos estáticos para el demo visual a menos que se pidiera integrarlo con los datos)
    const ctx = document.getElementById('expensesChart');
    if (ctx) {
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                datasets: [{
                    label: 'Gastos (COP)',
                    data: [720000, 750000, 710000, 810000, 815000, 850000],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    pointBackgroundColor: '#0f172a',
                    pointBorderColor: '#fff',
                    pointRadius: 4,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: false,
                        grid: { color: '#f1f5f9' },
                        ticks: {
                            callback: function(value) { return '$' + value / 1000 + 'k'; }
                        }
                    },
                    x: { grid: { display: false } }
                }
            }
        });
    }
});
