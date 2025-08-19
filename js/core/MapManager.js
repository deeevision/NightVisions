// js/core/MapManager.js - 지도 관리 클래스

import { MAP_CONFIG } from '../config/mapConfig.js';
import { formatStationInfo } from '../utils/formatters.js';

/**
 * Tmap 지도 관리 클래스
 */
export class MapManager {
    constructor(containerId, eventBus) {
        this.containerId = containerId;
        this.eventBus = eventBus;
        this.map = null;
        this.currentInfoWindow = null;
        this.markers = new Map();
        this.polylines = new Map();
    }

    /**
     * 지도 초기화
     */
    async init() {
        return new Promise((resolve, reject) => {
            try {
                // Tmap이 로드될 때까지 대기
                if (typeof Tmapv2 === 'undefined') {
                    setTimeout(() => this.init().then(resolve).catch(reject), 100);
                    return;
                }

                this.map = new Tmapv2.Map(this.containerId, {
                    center: new Tmapv2.LatLng(MAP_CONFIG.center.lat, MAP_CONFIG.center.lng),
                    width: MAP_CONFIG.width,
                    height: MAP_CONFIG.height,
                    zoom: MAP_CONFIG.zoom,
                    zoomControl: MAP_CONFIG.zoomControl,
                    scrollwheel: MAP_CONFIG.scrollwheel
                });

                this.setupMapEvents();
                console.log('Map initialized successfully');
                resolve(this.map);
            } catch (error) {
                console.error('Failed to initialize map:', error);
                reject(error);
            }
        });
    }

    /**
     * 지도 이벤트 설정
     */
    setupMapEvents() {
        // 지도 클릭 이벤트
        this.map.addListener('click', (e) => {
            this.closeInfoWindow();
            this.eventBus.emit('map:click', {
                lat: e.latLng.lat(),
                lng: e.latLng.lng()
            });
        });

        // 줌 변경 이벤트
        this.map.addListener('zoom_changed', () => {
            this.eventBus.emit('map:zoom', this.map.getZoom());
        });

        // 중심점 변경 이벤트
        this.map.addListener('center_changed', () => {
            const center = this.map.getCenter();
            this.eventBus.emit('map:center', {
                lat: center.lat(),
                lng: center.lng()
            });
        });
    }

    /**
     * 지도 객체 반환
     */
    getMap() {
        return this.map;
    }

    /**
     * 지도 중심 설정
     */
    setCenter(lat, lng, zoom = null) {
        if (!this.map) return;
        
        const center = new Tmapv2.LatLng(lat, lng);
        this.map.setCenter(center);
        
        if (zoom !== null) {
            this.map.setZoom(zoom);
        }
    }

    /**
     * 지도 범위 조정
     */
    fitBounds(stations) {
        if (!this.map || !stations || stations.length === 0) return;

        const bounds = new Tmapv2.LatLngBounds();
        
        stations.forEach(station => {
            bounds.extend(new Tmapv2.LatLng(station.y, station.x));
        });

        this.map.fitBounds(bounds, 50); // 50px padding
    }

    /**
     * 마커 생성
     */
    createMarker(options) {
        const {
            position,
            icon,
            iconSize,
            title,
            visible = true,
            data = {}
        } = options;

        const marker = new Tmapv2.Marker({
            position: new Tmapv2.LatLng(position.lat, position.lng),
            icon: icon,
            iconSize: iconSize ? new Tmapv2.Size(iconSize.width, iconSize.height) : null,
            title: title,
            map: visible ? this.map : null
        });

        // 마커에 데이터 저장
        marker._customData = data;

        // 클릭 이벤트
        marker.addListener('click', () => {
            this.eventBus.emit('marker:click', {
                marker: marker,
                data: data
            });
        });

        // 마우스 오버 이벤트
        marker.addListener('mouseover', () => {
            this.eventBus.emit('marker:hover', {
                marker: marker,
                data: data
            });
        });

        return marker;
    }

    /**
     * 폴리라인 생성
     */
    createPolyline(stations, options = {}) {
        if (!this.map || !stations || stations.length < 2) return null;

        try {
            const path = stations.map(station => 
                new Tmapv2.LatLng(station.y, station.x)
            );

            const polyline = new Tmapv2.Polyline({
                path: path,
                strokeColor: options.strokeColor || '#FF0000',
                strokeWeight: options.strokeWeight || 5,
                strokeOpacity: options.strokeOpacity || 0.8,
                strokeStyle: options.strokeStyle || 'solid',
                map: this.map  // 항상 맵에 추가하고 투명도로 제어
            });

            return polyline;
        } catch (error) {
            console.error('Error creating polyline:', error);
            return null;
        }
    }

    /**
     * 정보창 표시
     */
    showInfoWindow(station, route, currentHour) {
        // 기존 정보창 닫기
        this.closeInfoWindow();

        const content = formatStationInfo(station, route, currentHour);
        
        this.currentInfoWindow = new Tmapv2.InfoWindow({
            position: new Tmapv2.LatLng(station.y, station.x),
            content: content,
            type: 2,
            map: this.map
        });

        // 정보창 클릭 이벤트
        this.currentInfoWindow.addListener('click', () => {
            this.eventBus.emit('infowindow:click', { station, route });
        });
    }

    /**
     * 정보창 닫기
     */
    closeInfoWindow() {
        if (this.currentInfoWindow) {
            this.currentInfoWindow.setMap(null);
            this.currentInfoWindow = null;
        }
    }

    /**
     * 모든 마커 제거
     */
    clearAllMarkers() {
        this.markers.forEach(marker => {
            marker.setMap(null);
        });
        this.markers.clear();
    }

    /**
     * 모든 폴리라인 제거
     */
    clearAllPolylines() {
        this.polylines.forEach(polyline => {
            polyline.setMap(null);
        });
        this.polylines.clear();
    }

    /**
     * 지도 리사이즈
     */
    resize() {
        if (this.map) {
            // Tmap v2에서는 자동으로 처리되지만, 강제 새로고침이 필요한 경우
            const center = this.map.getCenter();
            setTimeout(() => {
                this.map.setCenter(center);
            }, 100);
        }
    }

    /**
     * 현재 줌 레벨 반환
     */
    getZoom() {
        return this.map ? this.map.getZoom() : null;
    }

    /**
     * 줌 레벨 설정
     */
    setZoom(zoom) {
        if (this.map) {
            this.map.setZoom(zoom);
        }
    }

    /**
     * 지도 타입 변경
     */
    setMapType(type) {
        if (!this.map) return;
        
        // Tmap v2 지도 타입
        const mapTypes = {
            'NORMAL': Tmapv2.Map.MapType.NORMAL,
            'SATELLITE': Tmapv2.Map.MapType.SATELLITE,
            'HYBRID': Tmapv2.Map.MapType.HYBRID
        };

        if (mapTypes[type]) {
            this.map.setMapType(mapTypes[type]);
        }
    }

    /**
     * 지도 컨트롤 추가
     */
    addControl(control, position) {
        if (!this.map) return;
        
        // 커스텀 컨트롤 추가 로직
        // Tmap v2에서는 기본 컨트롤만 제공
    }

    /**
     * 거리 계산 (두 좌표 사이)
     */
    calculateDistance(lat1, lng1, lat2, lng2) {
        const point1 = new Tmapv2.LatLng(lat1, lng1);
        const point2 = new Tmapv2.LatLng(lat2, lng2);
        
        // Haversine formula
        const R = 6371; // 지구 반경 (km)
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        
        return distance * 1000; // 미터 단위로 반환
    }

    /**
     * 스크린샷 캡처
     */
    captureScreenshot() {
        // HTML2Canvas 등을 사용한 스크린샷 기능
        // 별도 라이브러리 필요
        console.log('Screenshot feature requires additional library');
    }

    /**
     * 지도 초기화
     */
    reset() {
        this.clearAllMarkers();
        this.clearAllPolylines();
        this.closeInfoWindow();
        this.setCenter(MAP_CONFIG.center.lat, MAP_CONFIG.center.lng, MAP_CONFIG.zoom);
    }

    /**
     * 소멸자
     */
    destroy() {
        this.clearAllMarkers();
        this.clearAllPolylines();
        this.closeInfoWindow();
        
        if (this.map) {
            // 이벤트 리스너 제거
            this.map.destroy();
            this.map = null;
        }
    }
}