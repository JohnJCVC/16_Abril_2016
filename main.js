// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Global variables
let currentMission = 0;
const missions = document.querySelectorAll('.mission');
const navItems = document.querySelectorAll('.nav-item');
let introMap, tacticalMap;
let isLoading = true;
let iron = true;

//Data mining is here

// Data storage
let earthquakeData = {
    sismos: [],
    impacto: [],
    ayuda: [],
    ubicaciones: []
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    showLoadingScreen();
    loadAllData().then(() => {
        initializeApp();
    });
});

// Loading Screen
function showLoadingScreen() {
    const loadingProgress = document.getElementById('loadingProgress');
    let progress = 0;
    
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(hideLoadingScreen, 500);
        }
        loadingProgress.style.width = progress + '%';
    }, 200);
}

function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    loadingScreen.classList.add('hidden');
    setTimeout(() => {
        loadingScreen.style.display = 'none';
        isLoading = false;
        startCinematicIntro();
    }, 1000);
}

// Data Loading from CSV
async function loadAllData() {
    try {
        // Load seismic data
        earthquakeData.sismos = await d3.csv('data/sismos.csv', d => ({
            year: +d.year,
            magnitude: +d.magnitude,
            casualties: +d.casualties,
            location: d.location,
            depth: +d.depth
        }));

        // Load impact data
        earthquakeData.impacto = await d3.csv('data/impacto.csv', d => ({
            province: d.province,
            deaths: +d.deaths,
            injured: +d.injured,
            damage_level: d.damage_level,
            infrastructure_destroyed: +d.infrastructure_destroyed,
            infrastructure_damaged: +d.infrastructure_damaged
        }));

        // Load aid data
        earthquakeData.ayuda = await d3.csv('data/ayuda.csv', d => ({
            date: d.date,
            event: d.event,
            type: d.type,
            amount: +d.amount || 0,
            description: d.description
        }));

        // Load locations data
        earthquakeData.ubicaciones = await d3.csv('data/ubicaciones.csv', d => ({
            city: d.city,
            province: d.province,
            lat: +d.lat,
            lng: +d.lng,
            casualties: +d.casualties,
            damage_level: d.damage_level,
            population: +d.population
        }));

        console.log('All data loaded successfully:', earthquakeData);
    } catch (error) {
        console.error('Error loading data:', error);
        // Fallback to hardcoded data if CSV loading fails
        loadFallbackData();
    }
}

function loadFallbackData() {
    earthquakeData = {
        sismos: [
            { year: 1906, magnitude: 8.8, casualties: 1000, location: 'Esmeraldas', depth: 25 },
            { year: 1942, magnitude: 7.8, casualties: 200, location: 'Manabí', depth: 20 },
            { year: 1958, magnitude: 7.3, casualties: 111, location: 'Ambato', depth: 15 },
            { year: 1979, magnitude: 8.2, casualties: 600, location: 'Tumaco', depth: 30 },
            { year: 1998, magnitude: 7.1, casualties: 11, location: 'Bahía', depth: 18 },
            { year: 2016, magnitude: 7.8, casualties: 673, location: 'Pedernales', depth: 20 }
        ],
        impacto: [
            { province: 'Manabí', deaths: 344, injured: 2608, damage_level: 'severe', infrastructure_destroyed: 500, infrastructure_damaged: 800 },
            { province: 'Esmeraldas', deaths: 311, injured: 2977, damage_level: 'severe', infrastructure_destroyed: 300, infrastructure_damaged: 600 },
            { province: 'Guayas', deaths: 11, injured: 588, damage_level: 'moderate', infrastructure_destroyed: 50, infrastructure_damaged: 200 },
            { province: 'Los Ríos', deaths: 4, injured: 45, damage_level: 'light', infrastructure_destroyed: 10, infrastructure_damaged: 50 },
            { province: 'Santo Domingo', deaths: 3, injured: 56, damage_level: 'light', infrastructure_destroyed: 5, infrastructure_damaged: 30 }
        ],
        ayuda: [
            { date: '2016-04-16 18:58', event: 'Terremoto magnitud 7.8', type: 'disaster', amount: 0, description: 'Evento principal' },
            { date: '2016-04-16 20:00', event: 'Estado de excepción', type: 'government', amount: 0, description: 'Declaración presidencial' },
            { date: '2016-04-17 06:00', event: 'Primeros equipos de rescate', type: 'rescue', amount: 15, description: 'Equipos internacionales' },
            { date: '2016-04-18 12:00', event: 'Ayuda internacional', type: 'aid', amount: 400, description: 'Millones USD' },
            { date: '2016-04-20 08:00', event: 'Albergues temporales', type: 'shelter', amount: 500, description: 'Centros establecidos' },
            { date: '2016-04-25 10:00', event: 'Plan de reconstrucción', type: 'reconstruction', amount: 3344, description: 'Millones USD presupuesto' }
        ],
        ubicaciones: [
            { city: 'Pedernales', province: 'Manabí', lat: -0.071, lng: -80.058, casualties: 58, damage_level: 'severe', population: 57000 },
            { city: 'Portoviejo', province: 'Manabí', lat: -1.056, lng: -80.454, casualties: 15, damage_level: 'severe', population: 280000 },
            { city: 'Manta', province: 'Manabí', lat: -0.962, lng: -80.712, casualties: 7, damage_level: 'severe', population: 230000 },
            { city: 'Esmeraldas', province: 'Esmeraldas', lat: 0.959, lng: -79.652, casualties: 311, damage_level: 'severe', population: 190000 },
            { city: 'Guayaquil', province: 'Guayas', lat: -2.170, lng: -79.922, casualties: 8, damage_level: 'moderate', population: 2700000 },
            { city: 'Bahía de Caráquez', province: 'Manabí', lat: -0.596, lng: -80.423, casualties: 3, damage_level: 'moderate', population: 20000 }
        ]
    };
}

// Initialize main application
function initializeApp() {
    initScrollTriggers();
    initNavigation();
    initMaps();
    initVisualizations();
    initCounters();
    initTimelineControls();
    
    // Start background video if available
    const video = document.querySelector('.background-video');
    if (video) {
        video.play().catch(e => console.log('Video autoplay prevented'));
    }
}

// Cinematic intro animation
function startCinematicIntro() {
    const tl = gsap.timeline();
    
    // Animate title lines
    tl.to('.title-line', {
        opacity: 1,
        y: 0,
        duration: 1.2,
        stagger: 0.3,
        ease: 'power3.out'
    })
    .from('.mission-subtitle', {
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: 'power2.out'
    }, '-=0.5')
    .from('.stats-grid .stat-card', {
        opacity: 0,
        y: 50,
        scale: 0.8,
        duration: 0.8,
        stagger: 0.2,
        ease: 'back.out(1.7)'
    }, '-=0.3');
}

// Scroll Triggers
function initScrollTriggers() {
    // Progress HUD
    gsap.to('#hudProgress', {
        width: '100%',
        ease: 'none',
        scrollTrigger: {
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            scrub: true
        }
    });

    // Mission animations
    missions.forEach((mission, index) => {
        ScrollTrigger.create({
            trigger: mission,
            start: 'top center',
            end: 'bottom center',
            onEnter: () => updateNavigation(index),
            onEnterBack: () => updateNavigation(index)
        });

        // Animate mission elements
        const elements = mission.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right, .scale-in');
        elements.forEach((el, i) => {
            gsap.fromTo(el, 
                getInitialState(el),
                {
                    opacity: 1,
                    y: 0,
                    x: 0,
                    scale: 1,
                    duration: 1,
                    delay: i * 0.1,
                    ease: 'power2.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 80%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        });
    });
}

function getInitialState(element) {
    if (element.classList.contains('fade-in-up')) {
        return { opacity: 0, y: 50 };
    } else if (element.classList.contains('fade-in-left')) {
        return { opacity: 0, x: -50 };
    } else if (element.classList.contains('fade-in-right')) {
        return { opacity: 0, x: 50 };
    } else if (element.classList.contains('scale-in')) {
        return { opacity: 0, scale: 0.8 };
    }
    return { opacity: 0 };
}

// Navigation
function initNavigation() {
    navItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            missions[index].scrollIntoView({ behavior: 'smooth' });
        });
    });
}

function updateNavigation(index) {
    currentMission = index;
    navItems.forEach((item, i) => {
        item.classList.toggle('active', i === index);
    });
}

// Maps initialization
function initMaps() {
    // Intro map
    if (document.getElementById('introMap')) {
        introMap = L.map('introMap', {
            zoomControl: false,
            scrollWheelZoom: false,
            dragging: true
        }).setView([-0.5, -79.5], 7);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            attribution: '© OpenStreetMap contributors, © CARTO'
        }).addTo(introMap);

        // Epicenter with pulsing animation
        const epicenterIcon = L.divIcon({
            className: 'epicenter-marker',
            html: `<div style="
                background: #ff0040; 
                width: 25px; 
                height: 25px; 
                border-radius: 50%; 
                border: 3px solid white; 
                animation: pulse 2s infinite;
                box-shadow: 0 0 20px rgba(255, 0, 64, 0.8);
            "></div>`,
            iconSize: [31, 31],
            iconAnchor: [15.5, 15.5]
        });

        L.marker([-0.371, -79.940], { icon: epicenterIcon })
            .addTo(introMap)
            .bindPopup(`
                <div style="color: #000; font-family: 'Orbitron', monospace;">
                    <strong style="color: #ff0040;">EPICENTRO</strong><br>
                    Magnitud: 7.8<br>
                    Profundidad: 20 km<br>
                    Hora: 18:58:37
                </div>
            `);
    }

    // Tactical map
    setTimeout(() => {
        if (document.getElementById('tacticalMap')) {
            initTacticalMap();
        }
    }, 1000);
}

function initTacticalMap() {
    tacticalMap = L.map('tacticalMap').setView([-0.5, -79.5], 7);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(tacticalMap);

    // Add affected locations from data
    earthquakeData.ubicaciones.forEach(location => {
        const color = getDamageColor(location.damage_level);
        const radius = Math.max(location.casualties * 0.3, 8);

        const marker = L.circleMarker([location.lat, location.lng], {
            radius: radius,
            fillColor: color,
            color: 'white',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(tacticalMap);

        marker.bindPopup(`
            <div style="color: #000; font-family: 'Orbitron', monospace; min-width: 200px;">
                <strong style="color: ${color};">${location.city.toUpperCase()}</strong><br>
                <strong>Provincia:</strong> ${location.province}<br>
                <strong>Víctimas:</strong> ${location.casualties}<br>
                <strong>Población:</strong> ${location.population.toLocaleString()}<br>
                <strong>Nivel de daño:</strong> ${location.damage_level.toUpperCase()}
            </div>
        `);

        marker.on('click', () => {
            updateMapInfo(location);
        });
    });

    // Epicenter
    L.marker([-0.371, -79.940], {
        icon: L.divIcon({
            className: 'epicenter-marker-tactical',
            html: `<div style="
                background: #ff0040; 
                width: 20px; 
                height: 20px; 
                border-radius: 50%; 
                border: 2px solid white;
                box-shadow: 0 0 15px rgba(255, 0, 64, 0.8);
            "></div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        })
    }).addTo(tacticalMap)
    .bindPopup(`
        <div style="color: #000; font-family: 'Orbitron', monospace;">
            <strong style="color: #ff0040;">EPICENTRO</strong><br>
            16 de abril, 18:58<br>
            Magnitud: 7.8<br>
            Profundidad: 20 km
        </div>
    `);

    // Map controls
    initMapControls();
}

function getDamageColor(level) {
    switch(level) {
        case 'severe': return '#ff0040';
        case 'moderate': return '#ff9800';
        case 'light': return '#ffd700';
        default: return '#00d4ff';
    }
}

function updateMapInfo(location) {
    const mapInfo = document.getElementById('mapInfo');
    if (mapInfo) {
        mapInfo.innerHTML = `
            <div class="info-title">${location.city.toUpperCase()}</div>
            <div class="info-content">
                <strong>Provincia:</strong> ${location.province}<br>
                <strong>Víctimas:</strong> ${location.casualties}<br>
                <strong>Población:</strong> ${location.population.toLocaleString()}<br>
                <strong>Nivel de daño:</strong> ${location.damage_level.toUpperCase()}
            </div>
        `;
    }
}

function initMapControls() {
    const controlBtns = document.querySelectorAll('.control-btn');
    controlBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            controlBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const layer = btn.dataset.layer;
            // Here you would implement layer switching logic
            console.log('Switching to layer:', layer);
        });
    });
}

// Visualizations
function initVisualizations() {
    createTectonicVisualization();
    createSeismicHistoryVisualization();
    createProvincesChart();
    createInfrastructureChart();
    createRescueTimeline();
}

function createTectonicVisualization() {
    const container = document.getElementById('tectonicViz');
    if (!container) return;

    const svg = d3.select(container)
        .append('svg')
        .attr('width', '100%')
        .attr('height', '100%')
        .attr('viewBox', '0 0 500 400');

    // Background
    svg.append('rect')
        .attr('width', '100%')
        .attr('height', '100%')
        .attr('fill', 'rgba(0, 0, 0, 0.8)');

    // Nazca Plate
    svg.append('rect')
        .attr('x', 50)
        .attr('y', 150)
        .attr('width', 200)
        .attr('height', 120)
        .attr('fill', '#00d4ff')
        .attr('opacity', 0.7)
        .attr('rx', 10);

    svg.append('text')
        .attr('x', 150)
        .attr('y', 210)
        .attr('text-anchor', 'middle')
        .attr('fill', 'white')
        .attr('font-size', '16px')
        .attr('font-weight', 'bold')
        .text('PLACA DE NAZCA');

    // South American Plate
    svg.append('rect')
        .attr('x', 250)
        .attr('y', 100)
        .attr('width', 200)
        .attr('height', 200)
        .attr('fill', '#ffd700')
        .attr('opacity', 0.7)
        .attr('rx', 10);

    svg.append('text')
        .attr('x', 350)
        .attr('y', 200)
        .attr('text-anchor', 'middle')
        .attr('fill', 'black')
        .attr('font-size', '16px')
        .attr('font-weight', 'bold')
        .text('PLACA');

    svg.append('text')
        .attr('x', 350)
        .attr('y', 220)
        .attr('text-anchor', 'middle')
        .attr('fill', 'black')
        .attr('font-size', '16px')
        .attr('font-weight', 'bold')
        .text('SUDAMERICANA');

    // Fault line
    svg.append('line')
        .attr('x1', 250)
        .attr('y1', 100)
        .attr('x2', 250)
        .attr('y2', 300)
        .attr('stroke', '#ff0040')
        .attr('stroke-width', 4)
        .attr('stroke-dasharray', '10,5');

    // Epicenter
    svg.append('circle')
        .attr('cx', 250)
        .attr('cy', 200)
        .attr('r', 12)
        .attr('fill', '#ff0040')
        .attr('stroke', 'white')
        .attr('stroke-width', 3);

    // Animated waves
    for (let i = 0; i < 3; i++) {
        svg.append('circle')
            .attr('cx', 250)
            .attr('cy', 200)
            .attr('r', 12)
            .attr('fill', 'none')
            .attr('stroke', '#ff0040')
            .attr('stroke-width', 2)
            .attr('opacity', 0)
            .transition()
            .duration(2000)
            .delay(i * 500)
            .ease(d3.easeLinear)
            .attr('r', 80)
            .attr('opacity', 0)
            .attr('stroke-opacity', 0)
            .on('end', function() {
                d3.select(this).attr('r', 12).attr('opacity', 0).transition().duration(2000).delay(i * 500).attr('r', 80).attr('opacity', 0);
            });
    }

    svg.append('text')
        .attr('x', 270)
        .attr('y', 205)
        .attr('fill', '#ff0040')
        .attr('font-size', '14px')
        .attr('font-weight', 'bold')
        .text('EPICENTRO 2016');
}

function createSeismicHistoryVisualization() {
    const container = document.getElementById('seismicHistory');
    if (!container || !earthquakeData.sismos.length) return;

    const svg = d3.select(container).select('.timeline-viz')
        .append('svg')
        .attr('width', '100%')
        .attr('height', '100%')
        .attr('viewBox', '0 0 600 300');

    const data = earthquakeData.sismos;
    const margin = { top: 40, right: 40, bottom: 60, left: 60 };
    const width = 600 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const xScale = d3.scaleLinear()
        .domain(d3.extent(data, d => d.year))
        .range([0, width]);

    const yScale = d3.scaleLinear()
        .domain(d3.extent(data, d => d.magnitude))
        .range([height, 0]);

    const radiusScale = d3.scaleSqrt()
        .domain([0, d3.max(data, d => d.casualties)])
        .range([3, 20]);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Axes
    g.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format('d')))
        .selectAll('text')
        .attr('fill', '#cccccc');

    g.append('g')
        .call(d3.axisLeft(yScale))
        .selectAll('text')
        .attr('fill', '#cccccc');

    // Axis labels
    g.append('text')
        .attr('x', width / 2)
        .attr('y', height + 50)
        .attr('text-anchor', 'middle')
        .attr('fill', '#00d4ff')
        .attr('font-size', '14px')
        .text('AÑO');

    g.append('text')
        .attr('transform', 'rotate(-90)')
        .attr('x', -height / 2)
        .attr('y', -40)
        .attr('text-anchor', 'middle')
        .attr('fill', '#00d4ff')
        .attr('font-size', '14px')
        .text('MAGNITUD');

    // Earthquakes
    g.selectAll('.earthquake')
        .data(data)
        .enter()
        .append('circle')
        .attr('class', 'earthquake')
        .attr('cx', d => xScale(d.year))
        .attr('cy', d => yScale(d.magnitude))
        .attr('r', 0)
        .attr('fill', d => d.year === 2016 ? '#ff0040' : '#00d4ff')
        .attr('opacity', 0.8)
        .attr('stroke', 'white')
        .attr('stroke-width', 2)
        .transition()
        .duration(1000)
        .delay((d, i) => i * 200)
        .attr('r', d => radiusScale(d.casualties))
        .on('end', function(d) {
            if (d.year === 2016) {
                d3.select(this)
                    .transition()
                    .duration(1000)
                    .attr('r', radiusScale(d.casualties) * 1.5)
                    .transition()
                    .duration(1000)
                    .attr('r', radiusScale(d.casualties));
            }
        });

    // Tooltips
    g.selectAll('.earthquake')
        .on('mouseover', function(event, d) {
            d3.select(this).attr('opacity', 1);
            
            const tooltip = g.append('g')
                .attr('class', 'tooltip')
                .attr('transform', `translate(${xScale(d.year)}, ${yScale(d.magnitude) - 30})`);
            
            const rect = tooltip.append('rect')
                .attr('x', -60)
                .attr('y', -35)
                .attr('width', 120)
                .attr('height', 30)
                .attr('fill', 'rgba(0, 0, 0, 0.9)')
                .attr('stroke', '#00d4ff')
                .attr('rx', 5);
            
            tooltip.append('text')
                .attr('text-anchor', 'middle')
                .attr('fill', 'white')
                .attr('font-size', '12px')
                .attr('y', -20)
                .text(`${d.year}: M${d.magnitude}`);
                
            tooltip.append('text')
                .attr('text-anchor', 'middle')
                .attr('fill', '#ff0040')
                .attr('font-size', '10px')
                .attr('y', -8)
                .text(`${d.casualties} víctimas`);
        })
        .on('mouseout', function() {
            d3.select(this).attr('opacity', 0.8);
            g.select('.tooltip').remove();
        });
}

function createProvincesChart() {
    const container = document.getElementById('provincesChart');
    if (!container || !earthquakeData.impacto.length) return;

    const svg = d3.select(container)
        .append('svg')
        .attr('width', '100%')
        .attr('height', '100%')
        .attr('viewBox', '0 0 400 300');

    const data = earthquakeData.impacto.slice(0, 5); // Top 5 provinces
    const margin = { top: 40, right: 20, bottom: 80, left: 60 };
    const width = 400 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const xScale = d3.scaleBand()
        .domain(data.map(d => d.province))
        .range([0, width])
        .padding(0.2);

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.deaths)])
        .range([height, 0]);

    const colorScale = d3.scaleOrdinal()
        .domain(['severe', 'moderate', 'light'])
        .range(['#ff0040', '#ff9800', '#ffd700']);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Bars
    g.selectAll('.bar')
        .data(data)
        .enter()
        .append('rect')
        .attr('class', 'bar')
        .attr('x', d => xScale(d.province))
        .attr('y', height)
        .attr('width', xScale.bandwidth())
        .attr('height', 0)
        .attr('fill', d => colorScale(d.damage_level))
        .attr('stroke', 'white')
        .attr('stroke-width', 1)
        .transition()
        .duration(1000)
        .delay((d, i) => i * 200)
        .attr('y', d => yScale(d.deaths))
        .attr('height', d => height - yScale(d.deaths));

    // Labels
    g.selectAll('.bar-label')
        .data(data)
        .enter()
        .append('text')
        .attr('class', 'bar-label')
        .attr('x', d => xScale(d.province) + xScale.bandwidth() / 2)
        .attr('y', d => yScale(d.deaths) - 5)
        .attr('text-anchor', 'middle')
        .attr('font-size', '12px')
        .attr('font-weight', 'bold')
        .attr('fill', 'white')
        .text(d => d.deaths);

    // X-axis labels
    g.selectAll('.x-label')
        .data(data)
        .enter()
        .append('text')
        .attr('class', 'x-label')
        .attr('x', d => xScale(d.province) + xScale.bandwidth() / 2)
        .attr('y', height + 20)
        .attr('text-anchor', 'middle')
        .attr('font-size', '10px')
        .attr('fill', '#cccccc')
        .text(d => d.province)
        .call(wrap, xScale.bandwidth());

    // Title
    svg.append('text')
        .attr('x', 200)
        .attr('y', 25)
        .attr('text-anchor', 'middle')
        .attr('font-size', '14px')
        .attr('font-weight', 'bold')
        .attr('fill', '#00d4ff')
        .text('VÍCTIMAS POR PROVINCIA');
}

function createInfrastructureChart() {
    const container = document.getElementById('infrastructureChart');
    if (!container || !earthquakeData.impacto.length) return;

    const svg = d3.select(container)
        .append('svg')
        .attr('width', '100%')
        .attr('height', '100%')
        .attr('viewBox', '0 0 400 300');

    // Aggregate infrastructure data
    const infrastructureData = [
        { 
            type: 'Viviendas', 
            destroyed: d3.sum(earthquakeData.impacto, d => d.infrastructure_destroyed * 0.6),
            damaged: d3.sum(earthquakeData.impacto, d => d.infrastructure_damaged * 0.6)
        },
        { 
            type: 'Escuelas', 
            destroyed: d3.sum(earthquakeData.impacto, d => d.infrastructure_destroyed * 0.2),
            damaged: d3.sum(earthquakeData.impacto, d => d.infrastructure_damaged * 0.2)
        },
        { 
            type: 'Hospitales', 
            destroyed: d3.sum(earthquakeData.impacto, d => d.infrastructure_destroyed * 0.1),
            damaged: d3.sum(earthquakeData.impacto, d => d.infrastructure_damaged * 0.1)
        },
        { 
            type: 'Carreteras', 
            destroyed: d3.sum(earthquakeData.impacto, d => d.infrastructure_destroyed * 0.1),
            damaged: d3.sum(earthquakeData.impacto, d => d.infrastructure_damaged * 0.1)
        }
    ];

    const margin = { top: 40, right: 80, bottom: 60, left: 60 };
    const width = 400 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const xScale = d3.scaleBand()
        .domain(infrastructureData.map(d => d.type))
        .range([0, width])
        .padding(0.2);

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(infrastructureData, d => d.destroyed + d.damaged)])
        .range([height, 0]);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Destroyed bars
    g.selectAll('.bar-destroyed')
        .data(infrastructureData)
        .enter()
        .append('rect')
        .attr('class', 'bar-destroyed')
        .attr('x', d => xScale(d.type))
        .attr('y', height)
        .attr('width', xScale.bandwidth())
        .attr('height', 0)
        .attr('fill', '#ff0040')
        .transition()
        .duration(1000)
        .delay((d, i) => i * 200)
        .attr('y', d => yScale(d.destroyed))
        .attr('height', d => height - yScale(d.destroyed));

    // Damaged bars
    g.selectAll('.bar-damaged')
        .data(infrastructureData)
        .enter()
        .append('rect')
        .attr('class', 'bar-damaged')
        .attr('x', d => xScale(d.type))
        .attr('y', height)
        .attr('width', xScale.bandwidth())
        .attr('height', 0)
        .attr('fill', '#ff9800')
        .transition()
        .duration(1000)
        .delay((d, i) => i * 200 + 500)
        .attr('y', d => yScale(d.destroyed + d.damaged))
        .attr('height', d => height - yScale(d.destroyed + d.damaged) - (height - yScale(d.destroyed)));

    // X-axis labels
    g.selectAll('.x-label')
        .data(infrastructureData)
        .enter()
        .append('text')
        .attr('class', 'x-label')
        .attr('x', d => xScale(d.type) + xScale.bandwidth() / 2)
        .attr('y', height + 20)
        .attr('text-anchor', 'middle')
        .attr('font-size', '10px')
        .attr('fill', '#cccccc')
        .text(d => d.type);

    // Legend
    const legend = svg.append('g')
        .attr('transform', `translate(${width - 60}, 60)`);

    legend.append('rect')
        .attr('width', 15)
        .attr('height', 15)
        .attr('fill', '#ff0040');

    legend.append('text')
        .attr('x', 20)
        .attr('y', 12)
        .attr('font-size', '10px')
        .attr('fill', '#cccccc')
        .text('Destruidos');

    legend.append('rect')
        .attr('y', 20)
        .attr('width', 15)
        .attr('height', 15)
        .attr('fill', '#ff9800');

    legend.append('text')
        .attr('x', 20)
        .attr('y', 32)
        .attr('font-size', '10px')
        .attr('fill', '#cccccc')
        .text('Dañados');

    // Title
    svg.append('text')
        .attr('x', 200)
        .attr('y', 25)
        .attr('text-anchor', 'middle')
        .attr('font-size', '14px')
        .attr('font-weight', 'bold')
        .attr('fill', '#00d4ff')
        .text('INFRAESTRUCTURA AFECTADA');
}

function createRescueTimeline() {
    const container = document.getElementById('rescueTimeline');
    if (!container || !earthquakeData.ayuda.length) return;

    const svg = d3.select(container)
        .append('svg')
        .attr('width', '100%')
        .attr('height', '100%')
        .attr('viewBox', '0 0 800 300');

    const data = earthquakeData.ayuda;
    const colorMap = {
        disaster: '#ff0040',
        government: '#00d4ff',
        rescue: '#ff9800',
        aid: '#39ff14',
        shelter: '#9c27b0',
        reconstruction: '#ffd700'
    };

    const margin = { top: 50, right: 50, bottom: 50, left: 50 };
    const width = 800 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Timeline line
    g.append('line')
        .attr('x1', 0)
        .attr('y1', height / 2)
        .attr('x2', width)
        .attr('y2', height / 2)
        .attr('stroke', '#333')
        .attr('stroke-width', 3);

    // Timeline events
    data.forEach((event, i) => {
        const x = (i * width) / (data.length - 1);
        const y = height / 2;
        const isTop = i % 2 === 0;

        // Event circle
        g.append('circle')
            .attr('cx', x)
            .attr('cy', y)
            .attr('r', 0)
            .attr('fill', colorMap[event.type])
            .attr('stroke', 'white')
            .attr('stroke-width', 2)
            .transition()
            .duration(500)
            .delay(i * 300)
            .attr('r', 8);

        // Event line
        g.append('line')
            .attr('x1', x)
            .attr('y1', y)
            .attr('x2', x)
            .attr('y2', isTop ? y - 60 : y + 60)
            .attr('stroke', '#333')
            .attr('stroke-width', 1)
            .attr('opacity', 0)
            .transition()
            .duration(300)
            .delay(i * 300 + 200)
            .attr('opacity', 1);

        // Event box
        const boxY = isTop ? y - 100 : y + 80;
        const eventBox = g.append('g')
            .attr('transform', `translate(${x - 80}, ${boxY})`)
            .attr('opacity', 0);

        eventBox.append('rect')
            .attr('width', 160)
            .attr('height', 40)
            .attr('fill', colorMap[event.type])
            .attr('rx', 5)
            .attr('opacity', 0.9)
            .attr('stroke', 'white')
            .attr('stroke-width', 1);

        eventBox.append('text')
            .attr('x', 80)
            .attr('y', 15)
            .attr('text-anchor', 'middle')
            .attr('font-size', '10px')
            .attr('font-weight', 'bold')
            .attr('fill', 'white')
            .text(event.date.split(' ')[0]);

        eventBox.append('text')
            .attr('x', 80)
            .attr('y', 30)
            .attr('text-anchor', 'middle')
            .attr('font-size', '9px')
            .attr('fill', 'white')
            .text(event.event.length > 25 ? event.event.substring(0, 25) + '...' : event.event);

        eventBox.transition()
            .duration(500)
            .delay(i * 300 + 400)
            .attr('opacity', 1);
    });
}

// Counter animations
function initCounters() {
    const counters = document.querySelectorAll('[data-target]');
    
    counters.forEach(counter => {
        const target = parseInt(counter.dataset.target);
        
        ScrollTrigger.create({
            trigger: counter,
            start: 'top 80%',
            onEnter: () => {
                gsap.to({ value: 0 }, {
                    value: target,
                    duration: 2,
                    ease: 'power2.out',
                    onUpdate: function() {
                        counter.textContent = Math.floor(this.targets()[0].value).toLocaleString();
                    }
                });
            }
        });
    });

    // Main counter special animation
    const mainCounter = document.getElementById('mainCounter');
    if (mainCounter) {
        ScrollTrigger.create({
            trigger: mainCounter,
            start: 'top 80%',
            onEnter: () => {
                gsap.to({ value: 0 }, {
                    value: 673,
                    duration: 3,
                    ease: 'power2.out',
                    onUpdate: function() {
                        mainCounter.textContent = Math.floor(this.targets()[0].value);
                    }
                });
            }
        });
    }
}

// Timeline controls
function initTimelineControls() {
    const playBtn = document.getElementById('playTimeline');
    const resetBtn = document.getElementById('resetTimeline');
    
    if (playBtn) {
        playBtn.addEventListener('click', () => {
            // Animate timeline events
            const timelineEvents = document.querySelectorAll('#rescueTimeline circle');
            timelineEvents.forEach((event, i) => {
                gsap.fromTo(event, 
                    { scale: 1 },
                    { 
                        scale: 1.5, 
                        duration: 0.3, 
                        delay: i * 0.2,
                        yoyo: true,
                        repeat: 1
                    }
                );
            });
        });
    }
    
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            // Reset timeline animation
            createRescueTimeline();
        });
    }
}

// Utility functions
function wrap(text, width) {
    text.each(function() {
        const text = d3.select(this);
        const words = text.text().split(/\s+/).reverse();
        let word;
        let line = [];
        let lineNumber = 0;
        const lineHeight = 1.1;
        const y = text.attr('y');
        const dy = parseFloat(text.attr('dy')) || 0;
        let tspan = text.text(null).append('tspan').attr('x', text.attr('x')).attr('y', y).attr('dy', dy + 'em');
        
        while (word = words.pop()) {
            line.push(word);
            tspan.text(line.join(' '));
            if (tspan.node().getComputedTextLength() > width) {
                line.pop();
                tspan.text(line.join(' '));
                line = [word];
                tspan = text.append('tspan').attr('x', text.attr('x')).attr('y', y).attr('dy', ++lineNumber * lineHeight + dy + 'em').text(word);
            }
        }
    });
}

// Resize handler
window.addEventListener('resize', () => {
    if (introMap) {
        setTimeout(() => introMap.invalidateSize(), 100);
    }
    if (tacticalMap) {
        setTimeout(() => tacticalMap.invalidateSize(), 100);
    }
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (isLoading) return;
    
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        const nextMission = Math.min(currentMission + 1, missions.length - 1);
        missions[nextMission].scrollIntoView({ behavior: 'smooth' });
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        const prevMission = Math.max(currentMission - 1, 0);
        missions[prevMission].scrollIntoView({ behavior: 'smooth' });
    }
});

// Performance optimization
window.addEventListener('load', () => {
    // Preload critical resources
    const criticalImages = [
        '/earthquake-devastation-cinematic.png'
    ];
    
    criticalImages.forEach(src => {
        const img = new Image();
        img.src = src;
    });
});

// Error handling
window.addEventListener('error', (e) => {
    console.warn('Resource loading error:', e.filename);
});
