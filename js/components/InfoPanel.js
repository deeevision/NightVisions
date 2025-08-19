
// js/components/InfoPanel.js - 정보 패널 컴포넌트
export class InfoPanel {
    constructor(container, eventBus) {
        this.container = container;
        this.eventBus = eventBus;
        this.routes = {};
        this.statistics = null;
        this.currentHour = 0;
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.eventBus.on('ui:update', (data) => {
            this.routes = data.routes;
            this.statistics = data.statistics;
            this.currentHour = data.currentHour;
            this.update();
        });

        this.eventBus.on('routes:processed', (routes) => {
            this.routes = routes;
            this.update();
        });
    }

    render() {
        this.container.innerHTML = `
            <h3>📋 노선별 제어</h3>
            <div id="route-controls" class="route-controls">
                데이터를 로드하면 노선별 제어가 표시됩니다.
            </div>
            
            <hr style="margin: 15px 0; border: none; border-top: 1px solid #eee;">
            
            <h4 style="margin: 10px 0; color: #003c7b; font-size: 14px;">📊 현황 정보</h4>
            <div id="route-info" class="route-info">
                데이터를 로드하면 현황 정보가 표시됩니다.
            </div>
        `;
    }

    update() {
        this.updateRouteControls();
        this.updateRouteInfo();
    }

    updateRouteControls() {
        const container = document.getElementById('route-controls');
        if (!container) return;

        // 노선별로 그룹화
        const groupedRoutes = {};
        Object.values(this.routes).forEach(route => {
            if (!groupedRoutes[route.name]) {
                groupedRoutes[route.name] = [];
            }
            groupedRoutes[route.name].push(route);
        });

        let html = '';
        Object.keys(groupedRoutes).forEach(routeName => {
            const routes = groupedRoutes[routeName];
            let totalStations = 0;
            let totalPassengers = 0;
            let isVisible = false;

            routes.forEach(route => {
                totalStations += route.stations.length;
                if (route.visible) isVisible = true;
                
                route.stations.forEach(station => {
                    const data = station.hourlyData[this.currentHour] || { boarding: 0, alighting: 0 };
                    totalPassengers += data.boarding + data.alighting;
                });
            });

            html += `
                <div class="route-control-item ${isVisible ? 'visible' : ''}">
                    <div>
                        <div class="route-name">
                            <div class="route-color-indicator" 
                                 style="background: linear-gradient(90deg, ${routes[0].color}, ${routes[1]?.color || routes[0].color});"></div>
                            ${routeName} 노선
                        </div>
                        <div class="route-stats">
                            ${totalStations}개 정류소 · ${totalPassengers.toLocaleString()}명
                        </div>
                    </div>
                    <div>
                        ${routes.map(route => this.createRouteToggleButton(route)).join('')}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
        this.bindRouteControlEvents();
    }

    createRouteToggleButton(route) {
        const directionIcon = route.direction === '상행' ? '⬆️' : '⬇️';
        const buttonClass = route.visible ? 'visible' : 'hidden';
        const buttonText = route.visible ? '숨김' : '표시';
        
        return `
            <button class="route-toggle ${buttonClass}" 
                    data-route-key="${route.key}"
                    style="margin-left: 5px;">
                ${directionIcon}${buttonText}
            </button>
        `;
    }

    bindRouteControlEvents() {
        document.querySelectorAll('.route-toggle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const routeKey = e.target.dataset.routeKey;
                this.eventBus.emit('route:toggle', routeKey);
            });
        });
    }

    updateRouteInfo() {
        const container = document.getElementById('route-info');
        if (!container || !this.statistics) return;

        const currentHourStr = this.currentHour.toString().padStart(2, '0');
        const nextHourStr = (this.currentHour + 1).toString().padStart(2, '0');

        const html = `
            <div class="info-summary">
                <div class="info-title">${currentHourStr}:00-${nextHourStr}:00 현황</div>
                <div class="info-content">
                    표시된 방향: ${this.statistics.visibleRoutes}개<br>
                    총 정류소: ${this.statistics.totalStations}개<br>
                    총 승하차: ${this.statistics.totalPassengers.toLocaleString()}명
                </div>
            </div>
        `;

        container.innerHTML = html;
    }
}
