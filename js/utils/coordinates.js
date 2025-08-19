
// js/utils/coordinates.js - 좌표 관련 유틸리티
export function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // 지구 반경 (km)
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c * 1000; // 미터 단위로 반환
}

function toRad(deg) {
    return deg * (Math.PI / 180);
}

export function getBounds(stations) {
    if (!stations || stations.length === 0) return null;
    
    let minLat = Infinity, maxLat = -Infinity;
    let minLng = Infinity, maxLng = -Infinity;
    
    stations.forEach(station => {
        minLat = Math.min(minLat, station.y);
        maxLat = Math.max(maxLat, station.y);
        minLng = Math.min(minLng, station.x);
        maxLng = Math.max(maxLng, station.x);
    });
    
    return {
        southwest: { lat: minLat, lng: minLng },
        northeast: { lat: maxLat, lng: maxLng },
        center: {
            lat: (minLat + maxLat) / 2,
            lng: (minLng + maxLng) / 2
        }
    };
}

export function isInBounds(lat, lng, bounds) {
    return lat >= bounds.southwest.lat &&
           lat <= bounds.northeast.lat &&
           lng >= bounds.southwest.lng &&
           lng <= bounds.northeast.lng;
}