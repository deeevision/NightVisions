// js/services/RouteService.js - 노선 관리 서비스
import { ROUTE_COLORS, ROUTE_DIRECTION_RULES } from '../config/routeConfig.js';

export class RouteService {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.routes = {};
        this.stationData = [];
    }

    /**
     * 정류소 데이터 처리
     */
    processStationData(stations) {
        this.stationData = stations;
        this.routes = {};
        
        // 노선 및 방향별로 그룹화
        stations.forEach(station => {
            const routeKey = `${station.route}_${station.direction}`;
            
            if (!this.routes[routeKey]) {
                // 노선 색상 가져오기 - default 사용하지 않고 명시적 색상 지정
                let colors = ROUTE_COLORS[station.route];
                
                // 색상이 없으면 기본 색상 세트 사용
                if (!colors) {
                    console.warn(`No color defined for route ${station.route}, using fallback colors`);
                    colors = {
                        up: '#FF6600',  // 주황색
                        down: '#FF9966',  // 연한 주황색
                        name: station.route,
                        description: `${station.route} 노선`
                    };
                }
                
                this.routes[routeKey] = {
                    key: routeKey,
                    name: station.route,
                    direction: station.direction,
                    fullName: `${station.route} ${station.direction}`,
                    color: station.direction === '상행' ? colors.up : colors.down,
                    description: colors.description || '',
                    stations: [],
                    markers: [],
                    polylines: [],
                    visible: true,
                    statistics: {}
                };
                
                console.log(`Created route ${routeKey} with color:`, this.routes[routeKey].color);
            }
            
            this.routes[routeKey].stations.push(station);
        });
        
        // 각 노선의 통계 계산
        this.calculateRouteStatistics();
        
        // 이벤트 발생
        this.eventBus.emit('routes:processed', this.routes);
    }

    /**
     * 노선 통계 계산
     */
    calculateRouteStatistics() {
        Object.values(this.routes).forEach(route => {
            route.statistics = {
                stationCount: route.stations.length,
                totalPassengers: {},
                peakHour: null,
                peakPassengers: 0
            };
            
            // 시간대별 승하차 합계
            for (let hour = 0; hour <= 5; hour++) {
                let hourTotal = 0;
                route.stations.forEach(station => {
                    const data = station.hourlyData[hour] || { boarding: 0, alighting: 0 };
                    hourTotal += data.boarding + data.alighting;
                });
                
                route.statistics.totalPassengers[hour] = hourTotal;
                
                if (hourTotal > route.statistics.peakPassengers) {
                    route.statistics.peakPassengers = hourTotal;
                    route.statistics.peakHour = hour;
                }
            }
        });
    }

    /**
     * 모든 노선 반환
     */
    getAllRoutes() {
        return this.routes;
    }

    /**
     * 특정 노선 반환
     */
    getRoute(routeKey) {
        return this.routes[routeKey];
    }

    /**
     * 노선 수 반환
     */
    getRouteCount() {
        return Object.keys(this.routes).length;
    }

    /**
     * 노선 표시/숨김 토글
     */
    toggleRoute(routeKey) {
        if (!this.routes[routeKey]) {
            console.warn(`Route ${routeKey} not found`);
            return false;
        }
        
        const route = this.routes[routeKey];
        route.visible = !route.visible;
        
        // 마커와 폴리라인 상태 업데이트를 위해 플래그만 변경
        // 실제 표시/숨김은 app.js의 updateMarkers에서 처리
        
        this.eventBus.emit('route:visibility', {
            routeKey,
            visible: route.visible
        });
        
        return route.visible;
    }

    /**
     * 방향별 필터링
     */
    filterByDirection(direction) {
        Object.values(this.routes).forEach(route => {
            if (direction === 'all') {
                route.visible = true;
            } else if (direction === 'up') {
                route.visible = route.direction === '상행';
            } else if (direction === 'down') {
                route.visible = route.direction === '하행';
            }
        });
        
        this.eventBus.emit('routes:filtered', { direction });
    }

    /**
     * 모든 노선 표시/숨김
     */
    setAllRoutesVisibility(visible) {
        Object.values(this.routes).forEach(route => {
            route.visible = visible;
        });
        
        this.eventBus.emit('routes:visibility', { visible });
    }

    /**
     * 노선 통계 반환
     */
    getRouteStatistics(hour = null) {
        const stats = {
            totalRoutes: Object.keys(this.routes).length,
            visibleRoutes: 0,
            totalStations: 0,
            totalPassengers: 0,
            routeDetails: []
        };
        
        Object.values(this.routes).forEach(route => {
            if (route.visible) {
                stats.visibleRoutes++;
                stats.totalStations += route.stations.length;
                
                if (hour !== null) {
                    stats.totalPassengers += route.statistics.totalPassengers[hour] || 0;
                }
            }
            
            stats.routeDetails.push({
                name: route.name,
                direction: route.direction,
                stationCount: route.stations.length,
                passengers: hour !== null ? route.statistics.totalPassengers[hour] : 0,
                visible: route.visible
            });
        });
        
        return stats;
    }

    /**
     * 정류소 검색
     */
    searchStation(query) {
        const results = [];
        
        Object.values(this.routes).forEach(route => {
            route.stations.forEach(station => {
                if (station.name.includes(query) || 
                    (station.arsId && station.arsId.includes(query))) {
                    results.push({
                        station,
                        route: route.name,
                        direction: route.direction
                    });
                }
            });
        });
        
        return results;
    }

    /**
     * 노선별 정류소 정렬
     */
    sortStationsBySequence(routeKey) {
        if (!this.routes[routeKey]) return [];
        
        return [...this.routes[routeKey].stations].sort((a, b) => 
            a.sequence - b.sequence
        );
    }

    /**
     * 데이터 초기화
     */
    clear() {
        this.routes = {};
        this.stationData = [];
        this.eventBus.emit('routes:cleared');
    }
}
