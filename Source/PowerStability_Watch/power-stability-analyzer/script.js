class PowerStabilityAnalyzer {
    constructor() {
        this.busData = [];
        this.lineData = [];
        this.dataRanges = {};
        this.activeFilters = {};
        this.charts = {};
        this.networkSimulation = null;
        
        this.init();
    }

    async init() {
        try {
            await this.loadData();
            this.calculateDataRanges();
            this.createDynamicControls();
            this.initializeVisualizations();
            this.setupEventListeners();
            this.updateDataStatus('loaded');
        } catch (error) {
            console.error('Initialization error:', error);
            this.updateDataStatus('error', error.message);
        }
    }

    async loadData() {
        this.updateDataStatus('loading', 'Loading Research Data...');
        
        try {
            // Embedded CSV data to avoid CORS issues
            const busCSV = `Bus,Name,Type,V(pu),Angle(deg),Pd(MW),Qd(MVar),Pg(MW),Qg(MVar)
1,Egbin,Slack,1.05,0.0,0,0,Slack,Slack
2,Jebba GS,PV,1.05,-2.1,0,0,403,190
3,Kainji GS,PV,1.05,-3.8,0,0,288,200
4,Shiroro,PV,1.05,-4.2,0,0,500,200
5,Sapele,PV,1.05,-1.9,0,0,160,200
6,Geregu,PV,1.05,-5.1,0,0,531,210
7,Ikeja west,PQ,1.00,-8.5,515,384,0,0
8,Benin,PQ,1.00,-6.2,310,122,0,0
9,Lokoja,PQ,1.00,-4.8,243,122,0,0
10,N/Haven,PQ,1.00,-3.1,146,105,0,0
11,Oshogbo,PQ,1.00,-7.3,162,122,0,0
12,Onitsha TS,PQ,1.00,-2.4,149.04,108.54,0,0
13,Ganmo,PQ,1.00,-9.1,122,73,0,0
14,Jos,PQ,1.00,-10.2,57,41,0,0
15,Gwagwalada,PQ,1.00,-8.8,122,57,0,0
16,Kaduna,PQ,1.00,-11.5,16,10,0,0
17,Katampe,PQ,1.00,-7.9,235,118,0,0
18,Jebba Ts,PQ,1.00,-3.5,0,0,0,0
19,Kano,PQ,1.00,-12.1,195,105,0,0
20,Ihovbor,PV,1.05,-4.7,0,0,270,90
21,Ayede,PQ,1.00,-6.8,223,167,0,0
22,Ajaokuta,PQ,1.00,-5.4,98,73,0,0
23,Gombe,PQ,1.00,-13.2,260,138,0,0
24,B/Kebi,PQ,1.00,-4.1,119,69,0,0`;

            const lineCSV = `From_Bus,To_Bus,R(pu),X(pu),B/2(pu)
3,24,0.0111,0.0942,0.0052
3,18,0.0087,0.0742,0.0066
2,18,0.0029,0.0246,0.0200
11,18,0.0056,0.0477,0.0103
13,18,0.0031,0.0264,0.0186
11,13,0.0025,0.0213,0.0232
21,11,0.0041,0.0350,0.0141
7,11,0.0090,0.0766,0.0064
11,20,0.0081,0.0687,0.0072
8,20,0.0002,0.0015,0.3245
14,16,0.0071,0.0599,0.0082
23,14,0.0095,0.0805,0.0061
16,19,0.0082,0.0699,0.0070
16,4,0.0034,0.0292,0.0169
4,17,0.0052,0.0401,0.0122
15,4,0.0043,0.0365,0.0135
15,17,0.0014,0.0122,0.0406
7,1,0.0022,0.0173,0.0285
7,8,0.0101,0.0779,0.0063
1,8,0.0078,0.0663,0.0075
22,8,0.0073,0.0623,0.0079
8,12,0.0049,0.0416,0.0118
8,5,0.0019,0.0158,0.0312
12,10,0.0034,0.0292,0.0308
9,22,0.0014,0.0116,0.0427
9,15,0.0057,0.0486,0.0101
22,6,0.0002,0.0015,0.3245`;

            // Parse CSV data
            this.busData = this.parseCSV(busCSV);
            this.lineData = this.parseCSV(lineCSV);

            // Validate data integrity
            this.validateData();
            
            console.log('Data loaded successfully:', {
                busRecords: this.busData.length,
                lineRecords: this.lineData.length
            });

        } catch (error) {
            throw new Error(`Data loading failed: ${error.message}`);
        }
    }

    parseCSV(csvText) {
        const lines = csvText.trim().split('\n');
        const headers = lines[0].split(',');
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',');
            const record = {};
            
            headers.forEach((header, index) => {
                const value = values[index]?.trim();
                
                // Convert numeric values
                if (value && !isNaN(value) && value !== 'Slack') {
                    record[header] = parseFloat(value);
                } else {
                    record[header] = value;
                }
            });
            
            data.push(record);
        }

        return data;
    }

    validateData() {
        // Validate bus data structure
        const requiredBusFields = ['Bus', 'Name', 'Type', 'V(pu)', 'Pd(MW)', 'Qd(MVar)'];
        const requiredLineFields = ['From_Bus', 'To_Bus', 'R(pu)', 'X(pu)', 'B/2(pu)'];

        if (this.busData.length === 0) {
            throw new Error('Bus data is empty');
        }

        if (this.lineData.length === 0) {
            throw new Error('Line data is empty');
        }

        // Check if all required fields exist
        const busHeaders = Object.keys(this.busData[0]);
        const lineHeaders = Object.keys(this.lineData[0]);

        const missingBusFields = requiredBusFields.filter(field => !busHeaders.includes(field));
        const missingLineFields = requiredLineFields.filter(field => !lineHeaders.includes(field));

        if (missingBusFields.length > 0) {
            throw new Error(`Missing bus data fields: ${missingBusFields.join(', ')}`);
        }

        if (missingLineFields.length > 0) {
            throw new Error(`Missing line data fields: ${missingLineFields.join(', ')}`);
        }

        console.log('Data validation passed');
    }

    calculateDataRanges() {
        this.dataRanges = {
            bus: {},
            line: {}
        };

        // Calculate ranges for bus data
        const busNumericFields = ['Bus', 'V(pu)', 'Angle(deg)', 'Pd(MW)', 'Qd(MVar)'];
        busNumericFields.forEach(field => {
            const values = this.busData
                .map(record => record[field])
                .filter(value => typeof value === 'number' && !isNaN(value));

            if (values.length > 0) {
                this.dataRanges.bus[field] = {
                    min: Math.min(...values),
                    max: Math.max(...values),
                    step: this.calculateOptimalStep(values)
                };
            }
        });

        // Handle generation data separately (exclude "Slack" values)
        ['Pg(MW)', 'Qg(MVar)'].forEach(field => {
            const values = this.busData
                .map(record => record[field])
                .filter(value => typeof value === 'number' && !isNaN(value));
            
            if (values.length > 0) {
                this.dataRanges.bus[field] = {
                    min: Math.min(...values),
                    max: Math.max(...values),
                    step: this.calculateOptimalStep(values)
                };
            }
        });

        // Calculate ranges for line data
        const lineNumericFields = ['From_Bus', 'To_Bus', 'R(pu)', 'X(pu)', 'B/2(pu)'];
        lineNumericFields.forEach(field => {
            const values = this.lineData
                .map(record => record[field])
                .filter(value => typeof value === 'number' && !isNaN(value));
            
            if (values.length > 0) {
                this.dataRanges.line[field] = {
                    min: Math.min(...values),
                    max: Math.max(...values),
                    step: this.calculateOptimalStep(values)
                };
            }
        });

        console.log('Calculated data ranges:', this.dataRanges);
    }

    calculateOptimalStep(values) {
        const range = Math.max(...values) - Math.min(...values);
        const magnitude = Math.floor(Math.log10(range));
        const normalizedRange = range / Math.pow(10, magnitude);
        
        let step;
        if (normalizedRange <= 1) step = 0.01;
        else if (normalizedRange <= 2) step = 0.05;
        else if (normalizedRange <= 5) step = 0.1;
        else step = 0.5;
        
        return step * Math.pow(10, magnitude);
    }

    createDynamicControls() {
        const controlsGrid = document.getElementById('controlsGrid');
        controlsGrid.innerHTML = '';

        // Create controls for bus data parameters
        this.createControlGroup('Bus Analysis', this.dataRanges.bus, 'bus', controlsGrid);
        
        // Create controls for line data parameters
        this.createControlGroup('Line Analysis', this.dataRanges.line, 'line', controlsGrid);
    }

    createControlGroup(title, ranges, dataType, container) {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'control-group';
        groupDiv.innerHTML = `<h3 style="margin-bottom: 15px; color: #2c3e50;">${title}</h3>`;

        Object.entries(ranges).forEach(([field, range]) => {
            const controlDiv = this.createSliderControl(field, range, dataType);
            groupDiv.appendChild(controlDiv);
        });

        container.appendChild(groupDiv);
    }

    createSliderControl(field, range, dataType) {
        const controlDiv = document.createElement('div');
        controlDiv.className = 'slider-control';

        const fieldId = `${dataType}-${field}`;
        const currentValue = (range.min + range.max) / 2;
        
        // Initialize active filter
        this.activeFilters[fieldId] = {
            min: range.min,
            max: range.max,
            current: currentValue,
            field: field,
            dataType: dataType
        };

        controlDiv.innerHTML = `
            <label class="control-label" for="${fieldId}">${field}</label>
            <div class="slider-container">
                <input type="range" 
                       id="${fieldId}" 
                       class="range-slider"
                       min="${range.min}" 
                       max="${range.max}" 
                       step="${range.step}" 
                       value="${currentValue}">
                <div class="range-info">
                    <span class="range-bounds">Min: ${range.min.toFixed(3)}</span>
                    <span class="current-value" id="${fieldId}-value">${currentValue.toFixed(3)}</span>
                    <span class="range-bounds">Max: ${range.max.toFixed(3)}</span>
                </div>
            </div>
        `;

        // Add real-time event listener
        const slider = controlDiv.querySelector('.range-slider');
        const valueDisplay = controlDiv.querySelector('.current-value');

        slider.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            valueDisplay.textContent = value.toFixed(3);
            
            // Update active filter
            this.activeFilters[fieldId].current = value;
            
            // Trigger real-time updates with smooth transitions
            this.debounce(() => {
                this.updateVisualizationsInRealTime();
            }, 100);
        });

        slider.addEventListener('change', (e) => {
            // Final update with enhanced visual feedback
            this.updateVisualizationsWithTransitions();
        });

        return controlDiv;
    }

    debounce(func, wait) {
        if (this.debounceTimeout) {
            clearTimeout(this.debounceTimeout);
        }
        this.debounceTimeout = setTimeout(func, wait);
    }

    updateVisualizationsInRealTime() {
        const filteredBusData = this.applyFilters(this.busData, 'bus');
        const filteredLineData = this.applyFilters(this.lineData, 'line');

        // Calculate parameter sensitivities for highlighting
        const busSensitivities = this.calculateParameterSensitivity(filteredBusData, 'bus');
        const lineSensitivities = this.calculateParameterSensitivity(filteredLineData, 'line');

        // Update all visualizations with sensitivity data
        this.updateBusChart(filteredBusData, busSensitivities);
        this.updateLineChart(filteredLineData, lineSensitivities);
        this.updateDataTables(filteredBusData, filteredLineData, busSensitivities, lineSensitivities);
        this.updateNetworkVisualization(filteredBusData, filteredLineData, busSensitivities);
        this.updateStatistics(filteredBusData, filteredLineData);
    }

    updateVisualizationsWithTransitions() {
        // Add visual feedback for final updates
        const charts = document.querySelectorAll('.chart-container');
        charts.forEach(chart => {
            chart.style.transform = 'scale(0.98)';
            setTimeout(() => {
                chart.style.transform = 'scale(1)';
            }, 150);
        });

        this.updateVisualizationsInRealTime();
    }

    applyFilters(data, dataType) {
        // For power system analysis, we want to show all data but highlight based on parameter sensitivity
        // Return all data - filtering happens through parameter-based calculations
        return data;
    }

    // Calculate parameter sensitivity for highlighting
    calculateParameterSensitivity(data, dataType) {
        const sensitivities = {};

        data.forEach(record => {
            let sensitivity = 1.0; // Base sensitivity

            Object.values(this.activeFilters).forEach(filter => {
                if (filter.dataType !== dataType) return;

                const recordValue = record[filter.field];
                if (typeof recordValue !== 'number') return;

                // Calculate how sensitive this record is to the current parameter setting
                const deviation = Math.abs(recordValue - filter.current);
                const normalizedDeviation = deviation / (filter.max - filter.min);

                // Higher sensitivity for records closer to current parameter value
                const parameterSensitivity = Math.max(0.1, 1.0 - normalizedDeviation);
                sensitivity *= parameterSensitivity;
            });

            sensitivities[record.Bus || `${record.From_Bus}-${record.To_Bus}`] = sensitivity;
        });

        return sensitivities;
    }

    initializeVisualizations() {
        this.initializeBusChart();
        this.initializeLineChart();
        this.initializeNetworkVisualization();
        this.updateDataTables(this.busData, this.lineData);
        this.updateStatistics(this.busData, this.lineData);
        
        // Show visualization sections
        document.getElementById('controlsSection').style.display = 'block';
        document.getElementById('visualizationsSection').style.display = 'block';
    }

    initializeBusChart() {
        const ctx = document.getElementById('busChart').getContext('2d');
        
        this.charts.busChart = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Voltage vs Angle Profile',
                    data: this.busData.map(bus => ({
                        x: bus['Angle(deg)'],
                        y: bus['V(pu)'],
                        busName: bus.Name,
                        busType: bus.Type,
                        powerDemand: bus['Pd(MW)']
                    })),
                    backgroundColor: 'rgba(52, 152, 219, 0.6)',
                    borderColor: 'rgba(52, 152, 219, 1)',
                    pointRadius: 8,
                    pointHoverRadius: 12
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Bus Analysis: Voltage vs Angle Profile',
                        font: { size: 16, weight: 'bold' }
                    },
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const point = context.raw;
                                return [
                                    `Bus: ${point.busName}`,
                                    `Type: ${point.busType}`,
                                    `Angle: ${point.x}°`,
                                    `Voltage: ${point.y} pu`,
                                    `Power Demand: ${point.powerDemand} MW`
                                ];
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Voltage Angle (degrees)',
                            font: { weight: 'bold' }
                        },
                        grid: { alpha: 0.3 }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Voltage Magnitude (pu)',
                            font: { weight: 'bold' }
                        },
                        grid: { alpha: 0.3 }
                    }
                },
                animation: {
                    duration: 750,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    initializeLineChart() {
        const ctx = document.getElementById('lineChart').getContext('2d');
        
        this.charts.lineChart = new Chart(ctx, {
            type: 'bubble',
            data: {
                datasets: [{
                    label: 'Transmission Line Parameters',
                    data: this.lineData.map(line => ({
                        x: line['R(pu)'],
                        y: line['X(pu)'],
                        r: line['B/2(pu)'] * 100, // Scale bubble size
                        fromBus: line.From_Bus,
                        toBus: line.To_Bus
                    })),
                    backgroundColor: 'rgba(231, 76, 60, 0.6)',
                    borderColor: 'rgba(231, 76, 60, 1)',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Transmission Line Analysis: R-X Characteristics',
                        font: { size: 16, weight: 'bold' }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const point = context.raw;
                                return [
                                    `Line: ${point.fromBus} → ${point.toBus}`,
                                    `Resistance: ${point.x.toFixed(4)} pu`,
                                    `Reactance: ${point.y.toFixed(4)} pu`,
                                    `Susceptance: ${(point.r/100).toFixed(4)} pu`
                                ];
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Resistance (pu)',
                            font: { weight: 'bold' }
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Reactance (pu)',
                            font: { weight: 'bold' }
                        }
                    }
                },
                animation: {
                    duration: 750,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    initializeNetworkVisualization() {
        const svg = d3.select('#networkSvg');
        const container = document.querySelector('.network-container');

        // Ensure container has dimensions before initializing
        const width = Math.max(400, container.clientWidth - 40);
        const height = Math.max(300, container.clientHeight - 40);

        svg.attr('width', width).attr('height', height);

        // Create network data structure
        const nodes = this.busData.map(bus => ({
            id: bus.Bus,
            name: bus.Name,
            type: bus.Type,
            voltage: bus['V(pu)'],
            powerDemand: bus['Pd(MW)'],
            powerGeneration: bus['Pg(MW)']
        }));

        const links = this.lineData.map(line => ({
            source: line.From_Bus,
            target: line.To_Bus,
            resistance: line['R(pu)'],
            reactance: line['X(pu)'],
            susceptance: line['B/2(pu)']
        }));

        // Create force simulation
        this.networkSimulation = d3.forceSimulation(nodes)
            .force('link', d3.forceLink(links).id(d => d.id).distance(80))
            .force('charge', d3.forceManyBody().strength(-300))
            .force('center', d3.forceCenter(width/2, height/2))
            .force('collision', d3.forceCollide(20));

        // Create links
        const link = svg.selectAll('.link')
            .data(links)
            .enter().append('line')
            .attr('class', 'link')
            .style('stroke', '#34495e')
            .style('stroke-width', d => Math.sqrt(d.susceptance * 1000) + 1)
            .style('stroke-opacity', 0.6);

        // Create nodes
        const node = svg.selectAll('.node')
            .data(nodes)
            .enter().append('g')
            .attr('class', 'node')
            .call(d3.drag()
                .on('start', this.dragstarted.bind(this))
                .on('drag', this.dragged.bind(this))
                .on('end', this.dragended.bind(this)));

        // Add circles for nodes
        node.append('circle')
            .attr('r', d => Math.max(8, Math.sqrt(d.powerDemand) * 0.5))
            .style('fill', d => {
                switch(d.type) {
                    case 'Slack': return '#e74c3c';
                    case 'PV': return '#f39c12';
                    case 'PQ': return '#3498db';
                    default: return '#95a5a6';
                }
            })
            .style('stroke', '#2c3e50')
            .style('stroke-width', 2);

        // Add labels
        node.append('text')
            .attr('dy', -15)
            .attr('text-anchor', 'middle')
            .style('font-size', '10px')
            .style('font-weight', 'bold')
            .style('fill', '#2c3e50')
            .text(d => d.name.substring(0, 8));

        // Update positions on tick
        this.networkSimulation.on('tick', () => {
            link
                .attr('x1', d => d.source.x)
                .attr('y1', d => d.source.y)
                .attr('x2', d => d.target.x)
                .attr('y2', d => d.target.y);

            node
                .attr('transform', d => `translate(${d.x}, ${d.y})`);
        });

        // Store references for updates
        this.networkElements = { svg, nodes, links, node, link };
    }

    dragstarted(event, d) {
        if (!event.active) this.networkSimulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
    }

    dragged(event, d) {
        d.fx = event.x;
        d.fy = event.y;
    }

    dragended(event, d) {
        if (!event.active) this.networkSimulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
    }

    updateBusChart(filteredData, sensitivities) {
        if (!this.charts.busChart) return;

        this.charts.busChart.data.datasets[0].data = filteredData.map(bus => {
            const sensitivity = sensitivities[bus.Bus] || 0.5;
            const alpha = Math.max(0.3, sensitivity); // Minimum opacity
            const size = 8 + (sensitivity * 8); // Size based on sensitivity

            return {
                x: bus['Angle(deg)'],
                y: bus['V(pu)'],
                busName: bus.Name,
                busType: bus.Type,
                powerDemand: bus['Pd(MW)'],
                sensitivity: sensitivity
            };
        });

        // Update point styles based on sensitivity
        this.charts.busChart.data.datasets[0].pointRadius = filteredData.map(bus => {
            const sensitivity = sensitivities[bus.Bus] || 0.5;
            return 6 + (sensitivity * 10);
        });

        this.charts.busChart.data.datasets[0].pointBackgroundColor = filteredData.map(bus => {
            const sensitivity = sensitivities[bus.Bus] || 0.5;
            const alpha = Math.max(0.4, sensitivity);
            return `rgba(52, 152, 219, ${alpha})`;
        });

        this.charts.busChart.update('none'); // No animation for real-time updates
    }

    updateLineChart(filteredData, sensitivities) {
        if (!this.charts.lineChart) return;

        this.charts.lineChart.data.datasets[0].data = filteredData.map(line => {
            const lineId = `${line.From_Bus}-${line.To_Bus}`;
            const sensitivity = sensitivities[lineId] || 0.5;
            const alpha = Math.max(0.3, sensitivity);

            return {
                x: line['R(pu)'],
                y: line['X(pu)'],
                r: line['B/2(pu)'] * 100 * sensitivity, // Scale bubble size by sensitivity
                fromBus: line.From_Bus,
                toBus: line.To_Bus,
                sensitivity: sensitivity
            };
        });

        // Update bubble colors based on sensitivity
        this.charts.lineChart.data.datasets[0].backgroundColor = filteredData.map(line => {
            const lineId = `${line.From_Bus}-${line.To_Bus}`;
            const sensitivity = sensitivities[lineId] || 0.5;
            const alpha = Math.max(0.4, sensitivity);
            return `rgba(231, 76, 60, ${alpha})`;
        });

        this.charts.lineChart.update('none');
    }

    updateDataTables(busData, lineData, busSensitivities, lineSensitivities) {
        this.updateBusTable(busData, busSensitivities);
        this.updateLineTable(lineData, lineSensitivities);
    }

    updateBusTable(data, sensitivities) {
        const thead = document.getElementById('busTableHead');
        const tbody = document.getElementById('busTableBody');

        if (data.length === 0) return;

        // Create header
        thead.innerHTML = `
            <tr>
                ${Object.keys(data[0]).map(key => `<th>${key}</th>`).join('')}
            </tr>
        `;

        // Create body with sensitivity-based highlighting
        tbody.innerHTML = data.map((bus, index) => {
            const sensitivity = sensitivities[bus.Bus] || 0.5;
            const highlightClass = sensitivity > 0.8 ? 'highlighted-row' : '';
            const baseClass = index % 2 === 0 ? 'even' : 'odd';

            return `
                <tr class="${baseClass} ${highlightClass}" style="opacity: ${0.6 + sensitivity * 0.4};">
                    ${Object.values(bus).map(value =>
                        `<td>${typeof value === 'number' ? value.toFixed(3) : value}</td>`
                    ).join('')}
                </tr>
            `;
        }).join('');
    }

    updateLineTable(data, sensitivities) {
        const thead = document.getElementById('lineTableHead');
        const tbody = document.getElementById('lineTableBody');

        if (data.length === 0) return;

        thead.innerHTML = `
            <tr>
                ${Object.keys(data[0]).map(key => `<th>${key}</th>`).join('')}
            </tr>
        `;

        tbody.innerHTML = data.map((line, index) => {
            const lineId = `${line.From_Bus}-${line.To_Bus}`;
            const sensitivity = sensitivities[lineId] || 0.5;
            const highlightClass = sensitivity > 0.8 ? 'highlighted-row' : '';
            const baseClass = index % 2 === 0 ? 'even' : 'odd';

            return `
                <tr class="${baseClass} ${highlightClass}" style="opacity: ${0.6 + sensitivity * 0.4};">
                    ${Object.values(line).map(value =>
                        `<td>${typeof value === 'number' ? value.toFixed(4) : value}</td>`
                    ).join('')}
                </tr>
            `;
        }).join('');
    }

    updateNetworkVisualization(busData, lineData, busSensitivities) {
        if (!this.networkElements) return;

        // Update node data based on bus data and sensitivities
        this.networkElements.node
            .style('opacity', d => {
                const sensitivity = busSensitivities[d.id] || 0.5;
                return 0.4 + sensitivity * 0.6; // Opacity based on sensitivity
            })
            .select('circle')
            .transition()
            .duration(300)
            .attr('r', d => {
                const bus = busData.find(b => b.Bus === d.id);
                const sensitivity = busSensitivities[d.id] || 0.5;
                const baseRadius = bus ? Math.max(8, Math.sqrt(bus['Pd(MW)']) * 0.5) : 8;
                return baseRadius * (0.8 + sensitivity * 0.4); // Scale radius by sensitivity
            });

        // Update link data based on line data
        const activeLineIds = lineData.map(line => `${line.From_Bus}-${line.To_Bus}`);

        this.networkElements.link
            .style('opacity', d => {
                const linkId = `${d.source.id}-${d.target.id}`;
                const reverseLinkId = `${d.target.id}-${d.source.id}`;
                const isActive = activeLineIds.includes(linkId) || activeLineIds.includes(reverseLinkId);
                return isActive ? 0.8 : 0.2;
            })
            .style('stroke-width', d => {
                const linkId = `${d.source.id}-${d.target.id}`;
                const reverseLinkId = `${d.target.id}-${d.source.id}`;
                const isActive = activeLineIds.includes(linkId) || activeLineIds.includes(reverseLinkId);
                const baseWidth = Math.sqrt(d.susceptance * 1000) + 1;
                return isActive ? baseWidth * 1.5 : baseWidth * 0.5;
            });
    }

    updateStatistics(busData, lineData) {
        const statsGrid = document.getElementById('statsGrid');
        
        // Calculate statistics
        const stats = this.calculateStatistics(busData, lineData);
        
        statsGrid.innerHTML = Object.entries(stats).map(([key, stat]) => `
            <div class="stat-card">
                <div class="stat-title">${stat.title}</div>
                <div class="stat-value">${stat.value}</div>
                <div class="stat-unit">${stat.unit}</div>
            </div>
        `).join('');
    }

    calculateStatistics(busData, lineData) {
        const totalPowerDemand = busData.reduce((sum, bus) => sum + (bus['Pd(MW)'] || 0), 0);
        const totalPowerGeneration = busData.reduce((sum, bus) => {
            const pg = bus['Pg(MW)'];
            return sum + (typeof pg === 'number' ? pg : 0);
        }, 0);
        
        const avgVoltage = busData.reduce((sum, bus) => sum + bus['V(pu)'], 0) / busData.length;
        const totalLines = lineData.length;
        
        const avgResistance = lineData.reduce((sum, line) => sum + line['R(pu)'], 0) / lineData.length;
        const avgReactance = lineData.reduce((sum, line) => sum + line['X(pu)'], 0) / lineData.length;

        return {
            totalBuses: {
                title: 'Total Buses',
                value: busData.length.toString(),
                unit: 'buses'
            },
            totalPowerDemand: {
                title: 'Total Power Demand',
                value: totalPowerDemand.toFixed(1),
                unit: 'MW'
            },
            totalPowerGeneration: {
                title: 'Total Power Generation',
                value: totalPowerGeneration.toFixed(1),
                unit: 'MW'
            },
            avgVoltage: {
                title: 'Average Voltage',
                value: avgVoltage.toFixed(3),
                unit: 'pu'
            },
            totalLines: {
                title: 'Transmission Lines',
                value: totalLines.toString(),
                unit: 'lines'
            },
            avgResistance: {
                title: 'Average Resistance',
                value: avgResistance.toFixed(4),
                unit: 'pu'
            }
        };
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-button').forEach(button => {
            button.addEventListener('click', (e) => {
                const tabId = e.target.getAttribute('data-tab');
                this.switchTab(tabId);
            });
        });

        // Window resize handling
        window.addEventListener('resize', this.debounce(() => {
            this.handleResize();
        }, 250));
    }

    switchTab(tabId) {
        // Update tab buttons
        document.querySelectorAll('.tab-button').forEach(button => {
            button.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabId).classList.add('active');

        // Resize charts if necessary
        setTimeout(() => {
            Object.values(this.charts).forEach(chart => {
                if (chart && chart.resize) {
                    chart.resize();
                }
            });
        }, 100);
    }

    handleResize() {
        // Resize charts
        Object.values(this.charts).forEach(chart => {
            if (chart && chart.resize) {
                chart.resize();
            }
        });

        // Resize network visualization
        if (this.networkElements) {
            const container = document.querySelector('.network-container');
            const width = Math.max(400, container.clientWidth - 40);
            const height = Math.max(300, container.clientHeight - 40);

            this.networkElements.svg.attr('width', width).attr('height', height);
            this.networkSimulation.force('center', d3.forceCenter(width/2, height/2));
            this.networkSimulation.alpha(0.3).restart();
        }
    }

    updateDataStatus(status, message = '') {
        const statusElement = document.getElementById('dataStatus');
        
        switch (status) {
            case 'loading':
                statusElement.innerHTML = `<div class="loading">${message}</div>`;
                break;
            case 'loaded':
                statusElement.innerHTML = `
                    <div class="data-loaded">
                        ✓ Research Data loaded successfully - ${this.busData.length} buses, ${this.lineData.length} transmission lines
                    </div>
                `;
                break;
            case 'error':
                statusElement.innerHTML = `<div class="data-error">❌ Error: ${message}</div>`;
                break;
        }
    }
}

// Initialize the application when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new PowerStabilityAnalyzer();
});