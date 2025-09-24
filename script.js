
    
        // ---------------- Trend Chart ----------------
        const trendCtx = document.getElementById('trendChart').getContext('2d');
        const trendChart = new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'],
                datasets: [
                    { 
                        label: 'NDVI Index', 
                        data: [0.45, 0.5, 0.52, 0.48, 0.51, 0.53, 0.55], 
                        borderColor: '#2e7d32', 
                        backgroundColor: 'rgba(46, 125, 50, 0.1)',
                        fill: true,
                        tension: 0.3
                    },
                    { 
                        label: 'Soil Moisture (%)', 
                        data: [30, 35, 32, 28, 33, 31, 34], 
                        borderColor: '#1976d2', 
                        backgroundColor: 'rgba(25, 118, 210, 0.1)',
                        fill: true,
                        tension: 0.3
                    },
                    { 
                        label: 'Temperature (°C)', 
                        data: [22, 24, 25, 23, 24, 26, 24], 
                        borderColor: '#f57c00', 
                        backgroundColor: 'rgba(245, 124, 0, 0.1)',
                        fill: true,
                        tension: 0.3
                    }
                ]
            },
            options: { 
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: 'Field Health Metrics (Last 7 Days)'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        title: {
                            display: true,
                            text: 'Value'
                        }
                    }
                }
            }
        });

        // ---------------- Map ----------------
        const map = L.map('map').setView([37.77, -122.43], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { 
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' 
        }).addTo(map);
        
        // Add scale control
        L.control.scale({metric: true, imperial: false}).addTo(map);
        
        // Add legend
        const legend = L.control({position: 'bottomright'});
        legend.onAdd = function(map) {
            const div = L.DomUtil.create('div', 'legend');
            div.innerHTML = `
                <h6>Risk Zones</h6>
                <div><span style="background:red; opacity:0.5; width:15px; height:15px; display:inline-block; margin-right:5px;"></span> High Risk</div>
                <div><span style="background:orange; opacity:0.5; width:15px; height:15px; display:inline-block; margin-right:5px;"></span> Medium Risk</div>
                <div><span style="background:yellow; opacity:0.5; width:15px; height:15px; display:inline-block; margin-right:5px;"></span> Low Risk</div>
            `;
            return div;
        };
        legend.addTo(map);
        
        const zones = [
            { bounds: [[37.77, -122.43], [37.78, -122.42]], name: 'Zone A', risk: 'red', riskLevel: 'High' },
            { bounds: [[37.76, -122.44], [37.77, -122.43]], name: 'Zone B', risk: 'orange', riskLevel: 'Medium' },
            { bounds: [[37.75, -122.45], [37.76, -122.44]], name: 'Zone C', risk: 'yellow', riskLevel: 'Low' }
        ];
        
        zones.forEach(zone => {
            const rect = L.rectangle(zone.bounds, {
                color: zone.risk,
                weight: 2,
                fillOpacity: 0.3
            }).addTo(map);
            
            rect.bindPopup(`
                <strong>${zone.name}</strong><br>
                Risk Level: ${zone.riskLevel}<br>
                <button class="btn btn-sm btn-primary mt-2" onclick="focusOnZone('${zone.name}')">View Details</button>
            `);
            
            rect.on('click', function() {
                highlightZone(zone.name);
            });
        });

        // ---------------- Functions ----------------
        function highlightZone(zoneName) {
            // Highlight zone cards
            document.querySelectorAll('.zone-card').forEach(card => {
                if (card.dataset.zone === zoneName) {
                    card.classList.add('active');
                } else {
                    card.classList.remove('active');
                }
            });
            
            // Show alerts for this zone
            document.querySelectorAll('.alert-card').forEach(alert => {
                alert.style.display = 'block'; // Show all for demo, you can implement filtering
            });
        }
        
        function focusOnZone(zoneName) {
            highlightZone(zoneName);
            // You can add additional focus behavior here
            alert(`Showing detailed analysis for ${zoneName}`);
        }

        // ---------------- IoT + Satellite Simulation ----------------
        function fetchSensorData() {
            // Simulated IoT + satellite update
            const moisture = 25 + Math.random() * 10;
            const ndvi = 0.4 + Math.random() * 0.2;
            const temp = 20 + Math.random() * 8;
            
            // Update trend chart
            trendChart.data.datasets[0].data.push(ndvi);
            trendChart.data.datasets[1].data.push(moisture);
            trendChart.data.datasets[2].data.push(temp);
            trendChart.data.labels.push('Day ' + (trendChart.data.labels.length + 1));
            
            // Keep only last 10 data points
            if (trendChart.data.labels.length > 10) {
                trendChart.data.labels.shift();
                trendChart.data.datasets.forEach(dataset => {
                    dataset.data.shift();
                });
            }
            
            trendChart.update();
            
            // Update status cards with new values
            document.querySelectorAll('.sensor-value')[0].textContent = Math.round(moisture) + '%';
            document.querySelectorAll('.sensor-value')[2].textContent = ndvi.toFixed(2);
            document.querySelectorAll('.sensor-value')[1].textContent = Math.round(temp) + '°C';
        }

        // Refresh satellite image
        document.getElementById('refreshSatellite').addEventListener('click', function() {
            const img = document.getElementById('satelliteImg');
            img.src = "https://via.placeholder.com/800x400?text=Updated+Satellite+Image&t=" + new Date().getTime();
            
            // Add loading animation
            this.classList.add('fa-spin');
            setTimeout(() => {
                this.classList.remove('fa-spin');
            }, 1000);
        });

        // Auto refresh data every 10 seconds if live update is enabled
        setInterval(() => {
            if (document.getElementById('liveUpdateSwitch').checked) {
                fetchSensorData();
            }
        }, 10000);

        // Initialize zone highlighting
        document.querySelectorAll('.zone-card').forEach(card => {
            card.addEventListener('click', function() {
                highlightZone(this.dataset.zone);
            });
        });
    