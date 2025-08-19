
// js/config/mapConfig.js - 지도 설정
export const MAP_CONFIG = {
    center: {
        lat: 37.5665,
        lng: 126.9780
    },
    width: '100%',
    height: '100%',
    zoom: 11,
    minZoom: 9,
    maxZoom: 18,
    zoomControl: true,
    scrollwheel: true,
    mapType: 'NORMAL', // NORMAL, SATELLITE, HYBRID
    controls: {
        zoom: true,
        mapType: true,
        scale: true
    }
};

export const MAP_STYLES = {
    polyline: {
        up: {
            strokeWeight: 6,
            strokeOpacity: 0.9,
            strokeStyle: 'solid'
        },
        down: {
            strokeWeight: 5,
            strokeOpacity: 0.7,
            strokeStyle: 'dash'
        }
    },
    marker: {
        anchor: { x: 0.5, y: 1 },
        animation: true
    }
};
