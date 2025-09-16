document.addEventListener('DOMContentLoaded', () => {

    // Configuración común para los gráficos
    const colors = {
        efectivo: '#10b981',
        tarjeta: '#3b82f6',
        transferencia: '#8b5cf6',
        qr: '#f59e0b'
    };

    // --- DATOS ---
    const salesDataPrincipal = {
        efectivo: { amount: 487482, transactions: 67 },
        tarjeta: { amount: 116950, transactions: 9 },
        transferencia: { amount: 105824, transactions: 12 },
        qr: { amount: 37291, transactions: 9 }
    };
    const ventasDiariasPrincipal = [124591, 98234, 156782, 132456, 119876, 115608];

    const salesDataRafael = {
        efectivo: { amount: 210500, transactions: 45 },
        tarjeta: { amount: 95200, transactions: 15 },
        transferencia: { amount: 61300, transactions: 10 },
        qr: { amount: 15100, transactions: 5 }
    };
    const ventasDiariasRafael = [60100, 55200, 75000, 68300, 61400, 62100];

    // --- LÓGICA REUTILIZABLE ---

    // Función para formatear moneda
    function formatCurrency(value) {
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: 'ARS',
            minimumFractionDigits: 0
        }).format(value);
    }

    // Función para procesar datos y calcular totales
    function processSalesData(data) {
        const totalAmount = Object.values(data).reduce((sum, item) => sum + item.amount, 0);
        Object.keys(data).forEach(key => {
            data[key].percentage = (data[key].amount / totalAmount) * 100;
        });
        return { ...data, totalAmount };
    }

    // Función principal para renderizar un dashboard completo
    function renderDashboard(containerId, salesData, chartIds, dailySales) {
        const processedData = processSalesData(salesData);
        const totalVentas = processedData.totalAmount;
        const totalTransacciones = Object.values(processedData).reduce((sum, item) => sum + (item.transactions || 0), 0);
        const ticketPromedio = totalVentas / totalTransacciones;

        let metodoPrincipal = { name: '-', percentage: 0 };
        for (const key in salesData) {
            if (salesData[key].percentage > metodoPrincipal.percentage) {
                metodoPrincipal = { name: key.charAt(0).toUpperCase() + key.slice(1), percentage: salesData[key].percentage };
            }
        }

        // Actualizar tarjetas de estadísticas
        document.getElementById(`totalVentas${containerId}`).textContent = formatCurrency(totalVentas);
        document.getElementById(`totalTransacciones${containerId}`).textContent = totalTransacciones;
        document.getElementById(`ticketPromedio${containerId}`).textContent = formatCurrency(ticketPromedio);
        document.getElementById(`metodoPrincipal${containerId}`).textContent = `${metodoPrincipal.percentage.toFixed(1)}%`;
        document.getElementById(`nombreMetodoPrincipal${containerId}`).textContent = metodoPrincipal.name;

        // Actualizar tabla
        const tablaBody = document.querySelector(`#tabla${containerId} tbody`);
        tablaBody.innerHTML = '';
        Object.entries(salesData).forEach(([key, value]) => {
            const promedio = value.transactions > 0 ? value.amount / value.transactions : 0;
            const row = `
                <tr>
                    <td>
                        <div class="method-cell">
                            <div class="method-indicator" style="background: ${colors[key]};"></div>
                            ${key.charAt(0).toUpperCase() + key.slice(1)}
                        </div>
                    </td>
                    <td><strong>${formatCurrency(value.amount)}</strong></td>
                    <td>${value.transactions}</td>
                    <td>${formatCurrency(promedio)}</td>
                    <td><span class="percentage-badge">${value.percentage.toFixed(1)}%</span></td>
                </tr>
            `;
            tablaBody.innerHTML += row;
        });

        // Actualizar resumen ejecutivo
        document.getElementById(`resumenTotal${containerId}`).textContent = formatCurrency(totalVentas);
        document.getElementById(`resumenPromedio${containerId}`).textContent = formatCurrency(totalVentas / dailySales.length);
        document.getElementById(`resumenMetodo${containerId}`).textContent = `${metodoPrincipal.name} (${metodoPrincipal.percentage.toFixed(1)}%)`;

        // Crear gráfico de torta
        const pieCtx = document.getElementById(chartIds.pie).getContext('2d');
        new Chart(pieCtx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(salesData).map(k => k.charAt(0).toUpperCase() + k.slice(1)),
                datasets: [{
                    data: Object.values(salesData).map(d => d.amount),
                    backgroundColor: Object.values(colors),
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label;
                                const value = context.parsed;
                                const percentage = ((value / totalVentas) * 100).toFixed(1);
                                return `${label}: ${formatCurrency(value)} (${percentage}%)`;
                            }
                        }
                    }
                },
                animation: { animateRotate: true, duration: 2000 }
            }
        });

        // Crear gráfico de barras
        const barCtx = document.getElementById(chartIds.bar).getContext('2d');
        new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: Object.keys(salesData).map(k => k.charAt(0).toUpperCase() + k.slice(1)),
                datasets: [{
                    label: 'Monto ($)',
                    data: Object.values(salesData).map(d => d.amount),
                    backgroundColor: Object.values(colors),
                    borderRadius: 8,
                    borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${formatCurrency(context.parsed.y)}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { callback: function(value) { return '$' + (value / 1000) + 'k'; } },
                        grid: { color: 'rgba(0,0,0,0.1)' }
                    },
                    x: { grid: { display: false } }
                },
                animation: { duration: 2000, easing: 'easeOutBounce' }
            }
        });

        // Crear gráfico de líneas
        const lineCtx = document.getElementById(chartIds.line).getContext('2d');
        new Chart(lineCtx, {
            type: 'line',
            data: {
                labels: ['8 Sep', '9 Sep', '10 Sep', '11 Sep', '12 Sep', '13 Sep'],
                datasets: [{
                    label: 'Ventas Diarias',
                    data: dailySales,
                    borderColor: colors.efectivo,
                    backgroundColor: colors.efectivo + '20',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: colors.efectivo,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Ventas: ${formatCurrency(context.parsed.y)}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { callback: function(value) { return '$' + (value / 1000) + 'k'; } },
                        grid: { color: 'rgba(0,0,0,0.1)' }
                    },
                    x: { grid: { display: false } }
                },
                animation: { duration: 2000, easing: 'easeInOutQuart' }
            }
        });
    }

    // --- INICIALIZACIÓN DE DASHBOARDS ---
    renderDashboard('Principal', salesDataPrincipal, 
        { pie: 'pieChartPrincipal', bar: 'barChartPrincipal', line: 'lineChartPrincipal' }, 
        ventasDiariasPrincipal
    );

    renderDashboard('Rafael', salesDataRafael, 
        { pie: 'pieChartRafael', bar: 'barChartRafael', line: 'lineChartRafael' },
        ventasDiariasRafael
    );
});
