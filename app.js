document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggle Functionality
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const savedTheme = localStorage.getItem('travel_theme') || 'dark';
    let currentMapTileLayer = null;

    if (savedTheme === 'light') {
        document.body.setAttribute('data-theme', 'light');
        if (themeToggleBtn) themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    // Leaflet.js Real GIS Map Setup
    const mapElement = document.getElementById('realGisMap');
    let map = null;

    if (mapElement && typeof L !== 'undefined') {
        // Center of the trip route (around Wang Nam Khiao / Pak Chong)
        map = L.map('realGisMap').setView([14.5, 101.3], 8);

        // Map Tile Layers (Dark & Standard Light)
        const darkTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
        });

        const lightTiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        });

        // Set tile layer according to current theme
        currentMapTileLayer = document.body.getAttribute('data-theme') === 'light' ? lightTiles : darkTiles;
        currentMapTileLayer.addTo(map);

        // Coordinates for Key Trip Locations
        const coords = {
            huaiPong: [12.7275, 101.1465],       // Rayong Start/End
            tubLan: [14.2185, 101.9056],         // Tub Lan National Park
            banPa: [14.5509, 101.4903],          // Ban Pa (Pak Chong/Wang Nam Khiao)
            oraHostel: [13.7915, 100.5498],      // Bangkok Hostel
            kamphaengPhet: [16.1294, 99.2783],   // Khlong Lan, Kamphaeng Phet
            khaoYai: [14.4390, 101.3722]         // Khao Yai Lam Ta Khong Campground
        };

        // Custom Marker Popup Helper
        function createPopupContent(title, desc, dayText, gmapsLink) {
            return `
                <div style="font-family: 'Prompt', sans-serif; font-size: 12px; color: #0f172a; padding: 4px;">
                    <strong style="font-size: 13px; color: #0284c7; display: block; margin-bottom: 2px;">${title}</strong>
                    <span style="font-size: 11px; font-weight: 600; color: #16a34a; background: #dcfce7; padding: 2px 6px; border-radius: 4px; display: inline-block; margin-bottom: 4px;">${dayText}</span>
                    <p style="margin: 4px 0 6px 0; color: #475569;">${desc}</p>
                    <a href="${gmapsLink}" target="_blank" style="display: inline-block; padding: 3px 8px; background: #2563eb; color: #ffffff; text-decoration: none; border-radius: 4px; font-size: 11px; font-weight: 600;">📍 เปิดนำทางบน Google Maps</a>
                </div>
            `;
        }

        // Add Markers
        const markerHuaiPong = L.marker(coords.huaiPong).addTo(map)
            .bindPopup(createPopupContent('ห้วยโป่ง (ระยอง)', 'จุดล้อหมุนเริ่มต้นทริป 24 ก.ค. และจุดปิดทริป 2 ส.ค.', 'จุดเริ่มต้น / จบทริป', 'https://maps.google.com/?q=12.7275,101.1465'));

        const markerTubLan = L.marker(coords.tubLan).addTo(map)
            .bindPopup(createPopupContent('อุทยานแห่งชาติทับลาน', 'แคมปิ้งคืนแรก ชมอุโมงค์เชื่อมผืนป่า สาย 304', 'DAY 1 | 24 ก.ค.', 'https://maps.google.com/?q=อุทยานแห่งชาติทับลาน'));

        const markerBanPa = L.marker(coords.banPa).addTo(map)
            .bindPopup(createPopupContent('บ้านป้า (วังน้ำเขียว - ปากช่อง)', 'ศูนย์กลางทริป พักผ่อนและฝากรถมอเตอร์ไซค์', 'DAY 2, 3, 7, 8', 'https://maps.google.com/?q=14.5509490,101.4903806'));

        const markerKhlongLan = L.marker(coords.kamphaengPhet).addTo(map)
            .bindPopup(createPopupContent('อุทยานแห่งชาติคลองลาน (กำแพงเพชร)', 'เที่ยวน้ำตกคลองลานด้วยรถเช่า พักเมืองกำแพงเพชร', 'DAY 5 | 28 ก.ค.', 'https://maps.google.com/?q=อุทยานแห่งชาติคลองลาน'));

        const markerKhaoYai = L.marker(coords.khaoYai).addTo(map)
            .bindPopup(createPopupContent('อุทยานแห่งชาติเขาใหญ่ (ลานลำตะคอง)', 'แคมปิ้งส่งท้ายทริป สัมผัสอากาศเย็น', 'DAY 9 | 1 ส.ค.', 'https://maps.google.com/?q=อุทยานแห่งชาติเขาใหญ่'));

        // Draw Polylines for 4 Route Phases
        // Phase 1: Orange (Huai Pong -> Tub Lan)
        L.polyline([coords.huaiPong, coords.tubLan], {
            color: '#f97316',
            weight: 5,
            opacity: 0.85
        }).addTo(map).bindTooltip('เฟส 1: ห้วยโป่ง → อช.ทับลาน (218 กม.)');

        // Phase 2: Green (Tub Lan -> Ban Pa)
        L.polyline([coords.tubLan, coords.banPa], {
            color: '#22c55e',
            weight: 5,
            opacity: 0.85
        }).addTo(map).bindTooltip('เฟส 2: อช.ทับลาน → วังน้ำเขียว → บ้านป้า (78 กม.)');

        // Phase 3: Blue Dashed (Ban Pa -> Bangkok -> Kamphaeng Phet)
        L.polyline([coords.banPa, coords.oraHostel, coords.kamphaengPhet], {
            color: '#3b82f6',
            weight: 4,
            dashArray: '8, 8',
            opacity: 0.8
        }).addTo(map).bindTooltip('เฟส 3: รถบัส ปากช่อง ↔ กทม. ↔ กำแพงเพชร');

        // Phase 4: Red (Ban Pa -> Khao Yai -> Huai Pong)
        L.polyline([coords.banPa, coords.khaoYai, [14.1500, 101.3600], coords.huaiPong], {
            color: '#ef4444',
            weight: 5,
            opacity: 0.85
        }).addTo(map).bindTooltip('เฟส 4: ขากลับ เขาใหญ่ → ด่านเนินหอม → ห้วยโป่ง (190 กม.)');

        // Live GPS Tracker
        let userLocationMarker = null;
        let userLocationCircle = null;

        const trackGpsBtn = document.getElementById('trackGpsBtn');
        if (trackGpsBtn) {
            trackGpsBtn.addEventListener('click', () => {
                if (!navigator.geolocation) {
                    alert('เบราว์เซอร์ของคุณไม่รองรับการดึงพิกัด GPS');
                    return;
                }

                trackGpsBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> กำลังค้นหาตำแหน่ง...';

                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const lat = position.coords.latitude;
                        const lng = position.coords.longitude;
                        const accuracy = position.coords.accuracy;

                        if (userLocationMarker) map.removeLayer(userLocationMarker);
                        if (userLocationCircle) map.removeLayer(userLocationCircle);

                        userLocationMarker = L.circleMarker([lat, lng], {
                            radius: 9,
                            fillColor: '#3b82f6',
                            color: '#ffffff',
                            weight: 3,
                            opacity: 1,
                            fillOpacity: 0.9
                        }).addTo(map).bindPopup(`<b>📍 ตำแหน่งปัจจุบันของคุณ</b><br>ความแม่นยำประมาณ ${Math.round(accuracy)} เมตร`).openPopup();

                        userLocationCircle = L.circle([lat, lng], {
                            radius: accuracy,
                            color: '#3b82f6',
                            fillColor: '#3b82f6',
                            fillOpacity: 0.15
                        }).addTo(map);

                        map.setView([lat, lng], 13);
                        trackGpsBtn.innerHTML = '<i class="fa-solid fa-location-dot"></i> ตำแหน่งปัจจุบันของคุณถูกเปิดแล้ว';
                        trackGpsBtn.classList.add('btn-primary');
                    },
                    (error) => {
                        alert('ไม่สามารถดึงตำแหน่ง GPS ได้ กรุณาเปิดสิทธิ์ Location บนอุปกรณ์ของคุณ');
                        trackGpsBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> ติดตามตำแหน่ง GPS ของฉัน';
                    },
                    { enableHighAccuracy: true }
                );
            });
        }
    }

    // Theme Toggle Handler
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.body.getAttribute('data-theme');
            if (currentTheme === 'light') {
                document.body.removeAttribute('data-theme');
                localStorage.setItem('travel_theme', 'dark');
                themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
            } else {
                document.body.setAttribute('data-theme', 'light');
                localStorage.setItem('travel_theme', 'light');
                themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
            }
        });
    }

    // Day Tabs Filter
    const dayTabs = document.querySelectorAll('.day-tab');
    const dayBlocks = document.querySelectorAll('.day-block');

    dayTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            dayTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const selectedDay = tab.getAttribute('data-day');

            dayBlocks.forEach(block => {
                const blockDay = block.getAttribute('data-day-id');
                if (selectedDay === 'all' || blockDay === selectedDay) {
                    block.style.display = 'block';
                } else {
                    block.style.display = 'none';
                }
            });
        });
    });

    // Search Filter in Itinerary
    const searchInput = document.getElementById('itinerarySearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            
            dayBlocks.forEach(block => {
                const rows = block.querySelectorAll('.itinerary-table tbody tr');
                let hasVisibleRow = false;

                rows.forEach(row => {
                    const text = row.textContent.toLowerCase();
                    if (text.includes(query)) {
                        row.style.display = '';
                        hasVisibleRow = true;
                    } else {
                        row.style.display = 'none';
                    }
                });

                if (hasVisibleRow || query === '') {
                    block.style.display = 'block';
                } else {
                    block.style.display = 'none';
                }
            });
        });
    }

    // Checklist Management with LocalStorage
    const checkInputs = document.querySelectorAll('.chk-item');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('checklistProgressText');

    function updateChecklistProgress() {
        const total = checkInputs.length;
        let checkedCount = 0;

        checkInputs.forEach(chk => {
            const label = chk.closest('label');
            if (chk.checked) {
                checkedCount++;
                if (label) label.classList.add('completed');
            } else {
                if (label) label.classList.remove('completed');
            }
        });

        const percent = Math.round((checkedCount / total) * 100);
        if (progressFill) progressFill.style.width = `${percent}%`;
        if (progressText) progressText.textContent = `${percent}% เสร็จสิ้น (${checkedCount}/${total})`;
    }

    // Load saved checklist states
    const savedChecklist = JSON.parse(localStorage.getItem('travel_checklist_state') || '{}');
    checkInputs.forEach(chk => {
        const id = chk.getAttribute('data-id');
        if (savedChecklist[id]) {
            chk.checked = true;
        }

        chk.addEventListener('change', () => {
            const currentState = JSON.parse(localStorage.getItem('travel_checklist_state') || '{}');
            currentState[id] = chk.checked;
            localStorage.setItem('travel_checklist_state', JSON.stringify(currentState));
            updateChecklistProgress();
        });
    });

    updateChecklistProgress();
});
