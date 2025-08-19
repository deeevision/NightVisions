
// js/services/MarkerService.js - 마커 관리 서비스
import { PASSENGER_LEVELS, DISPLAY_MODES } from '../config/constants.js';
import { getPassengerLevel, getPassengerColor } from '../utils/colors.js';

export class MarkerService {
    constructor(map, eventBus) {
        this.map = map;
        this.eventBus = eventBus;
        this.markers = new Map();
        this.displayMode = DISPLAY_MODES.MARKER;
        this.markerCache = new Map();
    }

    /**
     * 표시 모드 설정
     */
    setDisplayMode(mode) {
        if (Object.values(DISPLAY_MODES).includes(mode)) {
            this.displayMode = mode;
            this.eventBus.emit('display:mode:changed', mode);
        }
    }

    /**
     * 마커 생성
     */
    createMarker(station, route) {
        if (this.displayMode === DISPLAY_MODES.OFF) {
            return this.createBasicMarker(station, route);
        }
        
        const iconUrl = this.createMarkerIcon(station, route.color);
        const size = this.getMarkerSize(station.boarding, station.alighting);
        
        const marker = new Tmapv2.Marker({
            position: new Tmapv2.LatLng(station.y, station.x),
            icon: iconUrl,
            iconSize: new Tmapv2.Size(size, size),
            title: station.name,
            map: null // 초기에는 지도에 표시하지 않음
        });
        
        // 마커 데이터 저장
        marker._customData = {
            station,
            route
        };
        
        // 클릭 이벤트
        marker.addListener('click', () => {
            this.eventBus.emit('station:click', {
                station,
                route
            });
        });
        
        // 마커 저장
        const markerId = `${route.key}_${station.arsId || station.sequence}`;
        this.markers.set(markerId, marker);
        
        return marker;
    }

    /**
     * 기본 마커 생성
     */
    createBasicMarker(station, route) {
        const marker = new Tmapv2.Marker({
            position: new Tmapv2.LatLng(station.y, station.x),
            icon: "http://tmapapi.sktelecom.com/upload/tmap/marker/pin_b_m_1.png",
            iconSize: new Tmapv2.Size(24, 38),
            title: station.name,
            map: null
        });
        
        marker._customData = { station, route };
        
        marker.addListener('click', () => {
            this.eventBus.emit('station:click', { station, route });
        });
        
        return marker;
    }

    /**
     * 커스텀 마커 아이콘 생성
     */
    createMarkerIcon(station, routeColor) {
        const total = (station.boarding || 0) + (station.alighting || 0);
        const level = getPassengerLevel(total);
        const color = getPassengerColor(level);
        const size = this.getMarkerSize(station.boarding, station.alighting);
        
        // 캐시 키
        const cacheKey = `${total}_${color}_${size}`;
        if (this.markerCache.has(cacheKey)) {
            return this.markerCache.get(cacheKey);
        }
        
        // 캔버스로 마커 생성
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = size;
        canvas.height = size;
        
        // 그림자 효과
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        
        // 원형 배경
        ctx.fillStyle = color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(size/2, size/2, size/2 - 3, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
        
        // 텍스트
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = 'white';
        ctx.font = `bold ${Math.max(10, size/3)}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(total.toString(), size/2, size/2);
        
        const dataUrl = canvas.toDataURL();
        this.markerCache.set(cacheKey, dataUrl);
        
        return dataUrl;
    }

    /**
     * 마커 크기 계산
     */
    getMarkerSize(boarding, alighting) {
        const total = (boarding || 0) + (alighting || 0);
        
        for (const level of Object.values(PASSENGER_LEVELS)) {
            if (total >= level.min) {
                return level.size;
            }
        }
        
        return PASSENGER_LEVELS.VERY_LOW.size;
    }

    /**
     * 마커 표시
     */
    showMarker(marker) {
        if (marker && this.map) {
            try {
                marker.setMap(this.map);
            } catch (error) {
                console.warn('Error showing marker:', error);
            }
        }
    }

    /**
     * 마커 숨김
     */
    hideMarker(marker) {
        if (marker) {
            try {
                marker.setMap(null);
            } catch (error) {
                console.warn('Error hiding marker:', error);
            }
        }
    }

    /**
     * 모든 마커 제거
     */
    clearAllMarkers() {
        this.markers.forEach((marker, key) => {
            try {
                if (marker && marker.setMap) {
                    marker.setMap(null);
                }
            } catch (error) {
                console.warn(`Error removing marker ${key}:`, error);
            }
        });
        this.markers.clear();
    }

    /**
     * 마커 업데이트
     */
    updateMarker(markerId, station) {
        const marker = this.markers.get(markerId);
        if (!marker) return;
        
        const route = marker._customData.route;
        const newIcon = this.createMarkerIcon(station, route.color);
        const newSize = this.getMarkerSize(station.boarding, station.alighting);
        
        marker.setIcon(newIcon);
        marker.setIconSize(new Tmapv2.Size(newSize, newSize));
        marker._customData.station = station;
    }

    /**
     * 마커 클러스터링
     */
    enableClustering() {
        // Tmap에서 클러스터링을 지원하는 경우 구현
        console.log('Clustering feature to be implemented');
    }

    /**
     * 히트맵 모드
     */
    enableHeatmap() {
        // 히트맵 표시 구현
        console.log('Heatmap feature to be implemented');
    }

    /**
     * 마커 캐시 초기화
     */
    clearCache() {
        this.markerCache.clear();
    }
}