
// js/utils/formatters.js - 데이터 포맷터
export function formatTime(hour) {
    return hour.toString().padStart(2, '0') + ':00';
}

export function formatTimeRange(startHour, endHour) {
    return `${formatTime(startHour)} - ${formatTime(endHour)}`;
}

export function formatNumber(num) {
    return num.toLocaleString('ko-KR');
}

export function formatPercentage(value, total, decimals = 1) {
    if (total === 0) return '0%';
    return ((value / total) * 100).toFixed(decimals) + '%';
}

export function formatStationInfo(station, route, currentHour) {
    const total = (station.boarding || 0) + (station.alighting || 0);
    const level = getPassengerLevel(total);
    const levelText = getLevelText(level);
    
    const currentHourStr = formatTime(currentHour);
    const nextHourStr = formatTime(currentHour + 1);
    
    const directionIcon = station.direction === '상행' ? '⬆️' : '⬇️';
    const directionColor = station.direction === '상행' ? '#0066cc' : '#cc6600';
    
    let html = '<div class="info-window">';
    html += `<h4>${route.name} 노선 <span style="color: ${directionColor};">${directionIcon} ${station.direction}</span></h4>`;
    html += `<p><strong>${station.name}</strong></p>`;
    
    if (station.arsId && station.arsId !== '~') {
        html += `<p>정류소 번호: ${station.arsId}</p>`;
    }
    
    if (station.sequence) {
        html += `<p>노선 순번: ${station.sequence}번째 정류소</p>`;
    }
    
    html += '<div class="info-section">';
    html += `<p><strong>🕐 ${currentHourStr} - ${nextHourStr}</strong></p>`;
    html += `<p>🔵 승차: ${station.boarding || 0}명</p>`;
    html += `<p>🔴 하차: ${station.alighting || 0}명</p>`;
    html += `<p>📊 총 인원: <strong>${total}명</strong></p>`;
    html += `<p>📈 이용량: <span style="color:${getPassengerColor(level)}; font-weight: bold;">${levelText}</span></p>`;
    html += '</div>';
    
    // 전체 시간대 요약
    if (station.hourlyData) {
        const summary = getHourlySummary(station.hourlyData);
        html += '<div class="info-section">';
        html += '<p><strong>📊 전체 시간대 요약</strong></p>';
        html += `<p>총 이용량: ${formatNumber(summary.total)}명</p>`;
        if (summary.peakCount > 0) {
            html += `<p>피크 시간: ${formatTime(summary.peakHour)} (${formatNumber(summary.peakCount)}명)</p>`;
        }
        html += '</div>';
    }
    
    html += '</div>';
    
    return html;
}

function getLevelText(level) {
    const levelMap = {
        'very-high': '매우 많음',
        'high': '많음',
        'medium': '보통',
        'low': '적음',
        'very-low': '매우 적음'
    };
    return levelMap[level] || '알 수 없음';
}

function getHourlySummary(hourlyData) {
    let total = 0;
    let peakHour = 0;
    let peakCount = 0;
    
    for (let h = 0; h <= 5; h++) {
        const data = hourlyData[h] || { boarding: 0, alighting: 0 };
        const hourTotal = data.boarding + data.alighting;
        total += hourTotal;
        
        if (hourTotal > peakCount) {
            peakCount = hourTotal;
            peakHour = h;
        }
    }
    
    return { total, peakHour, peakCount };
}
