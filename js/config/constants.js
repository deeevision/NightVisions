// js/config/constants.js - 상수 정의
export const APP_CONFIG = {
    APP_NAME: '서울 심야버스 지도',
    VERSION: '2.0.0',
    TMAP_API_KEY: '23vz6tmBTL4rojdM545GJ5C87TDIEqBD7Gaa0VRy',
    MAX_ZOOM: 15,
    MIN_ZOOM: 12,
    DEFAULT_ZOOM: 13,
    TIME_HOURS: [0, 1, 2, 3, 4, 5], // 심야 시간대
    CACHE_DURATION: 3600000, // 1시간 (밀리초)
};

export const PASSENGER_LEVELS = {
    VERY_HIGH: { min: 1000, color: '#dc3545', label: '매우 많음', size: 40 },
    HIGH: { min: 500, color: '#fd7e14', label: '많음', size: 32 },
    MEDIUM: { min: 100, color: '#ffc107', label: '보통', size: 26 },
    LOW: { min: 50, color: '#28a745', label: '적음', size: 20 },
    VERY_LOW: { min: 0, color: '#6c757d', label: '매우 적음', size: 16 }
};

export const DISPLAY_MODES = {
    MARKER: 'marker',
    HEATMAP: 'heatmap',
    CLUSTER: 'cluster',
    OFF: 'off'
};

export const API_ENDPOINTS = {
    SAMPLE_DATA: '/assets/data/sample-data.json',
    ROUTE_INFO: '/api/routes',
    STATION_INFO: '/api/stations'
};
