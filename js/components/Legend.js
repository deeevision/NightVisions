
// js/components/Legend.js - 범례 컴포넌트
import { PASSENGER_LEVELS } from '../config/constants.js';

export class Legend {
    constructor(container, eventBus) {
        this.container = container;
        this.eventBus = eventBus;
    }

    render() {
        let html = '<h4>📊 승하차 인원 범례</h4>';
        
        const levels = [
            { ...PASSENGER_LEVELS.VERY_HIGH, min: 1000 },
            { ...PASSENGER_LEVELS.HIGH, min: 500 },
            { ...PASSENGER_LEVELS.MEDIUM, min: 100 },
            { ...PASSENGER_LEVELS.LOW, min: 50 },
            { ...PASSENGER_LEVELS.VERY_LOW, min: 0 }
        ];

        levels.forEach(level => {
            const rangeText = this.getRangeText(level.min);
            html += `
                <div class="legend-item">
                    <div class="legend-color" style="background: ${level.color};"></div>
                    <span>${level.label} (${rangeText})</span>
                </div>
            `;
        });

        this.container.innerHTML = html;
    }

    getRangeText(min) {
        if (min >= 1000) return '1000명 이상';
        if (min >= 500) return '500-999명';
        if (min >= 100) return '100-499명';
        if (min >= 50) return '50-99명';
        return '50명 미만';
    }

    update(data) {
        // 필요한 경우 범례 업데이트
        // 예: 동적 범위 조정
    }
}