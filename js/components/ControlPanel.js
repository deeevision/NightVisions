// js/components/ControlPanel.js - 컨트롤 패널 컴포넌트
import { APP_CONFIG, DISPLAY_MODES } from '../config/constants.js';

export class ControlPanel {
    constructor(container, eventBus) {
        this.container = container;
        this.eventBus = eventBus;
        this.currentHour = 0;
        this.displayMode = DISPLAY_MODES.MARKER;
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.eventBus.on('time:change', (hour) => {
            this.currentHour = hour;
            this.updateTimeDisplay();
        });
    }

    render() {
        this.container.innerHTML = `
            <div class="control-section">
                <div class="control-title">🕐 시간대 선택</div>
                <div class="time-display" id="time-display">00:00 - 01:00</div>
                <input type="range" class="time-slider" id="time-slider" 
                       min="0" max="5" value="0" step="1">
                <div class="time-buttons" id="time-buttons"></div>
            </div>
            
            <div class="control-section">
                <div class="control-title">👁️ 표시 옵션</div>
                <button class="control-button active" id="btn-all-show">모든 노선 표시</button>
                <button class="control-button" id="btn-all-hide">모든 노선 숨김</button>
                <button class="control-button" id="btn-dir-up">상행만 표시</button>
                <button class="control-button" id="btn-dir-down">하행만 표시</button>
                <button class="control-button" id="btn-dir-all">상하행 모두</button>
            </div>
            
            <div class="control-section">
                <div class="control-title">📊 승하차 표시</div>
                <button class="control-button active" id="btn-mode-marker">마커 크기로 표시</button>
                <button class="control-button" id="btn-mode-off">표시 안함</button>
            </div>
        `;

        this.renderTimeButtons();
        this.bindEvents();
    }

    renderTimeButtons() {
        const container = document.getElementById('time-buttons');
        if (!container) return;

        let html = '';
        for (let hour = 0; hour <= 5; hour++) {
            const isActive = hour === this.currentHour ? 'active' : '';
            html += `<div class="time-button ${isActive}" data-hour="${hour}">${hour.toString().padStart(2, '0')}시</div>`;
        }
        container.innerHTML = html;
    }

    bindEvents() {
        // 시간 슬라이더
        const slider = document.getElementById('time-slider');
        if (slider) {
            // input 이벤트에서는 시각적 업데이트만
            slider.addEventListener('input', (e) => {
                const value = parseInt(e.target.value);
                this.updateTimeDisplay(value);
                
                // 시간 버튼 활성화 (시각적 피드백)
                document.querySelectorAll('.time-button').forEach((btn, index) => {
                    btn.classList.toggle('active', index === value);
                });
            });
            
            // change 이벤트에서 실제 데이터 변경
            slider.addEventListener('change', (e) => {
                const value = parseInt(e.target.value);
                this.changeHour(value);
            });
        }

        // 시간 버튼
        document.querySelectorAll('.time-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const hour = parseInt(e.target.dataset.hour);
                this.changeHour(hour);
            });
        });

        // 표시 옵션 버튼
        document.getElementById('btn-all-show')?.addEventListener('click', () => {
            this.eventBus.emit('routes:show:all', true);
        });

        document.getElementById('btn-all-hide')?.addEventListener('click', () => {
            this.eventBus.emit('routes:show:all', false);
        });

        document.getElementById('btn-dir-up')?.addEventListener('click', () => {
            this.eventBus.emit('direction:filter', 'up');
        });

        document.getElementById('btn-dir-down')?.addEventListener('click', () => {
            this.eventBus.emit('direction:filter', 'down');
        });

        document.getElementById('btn-dir-all')?.addEventListener('click', () => {
            this.eventBus.emit('direction:filter', 'all');
        });

        // 표시 모드 버튼
        document.getElementById('btn-mode-marker')?.addEventListener('click', () => {
            this.setDisplayMode(DISPLAY_MODES.MARKER);
        });

        document.getElementById('btn-mode-off')?.addEventListener('click', () => {
            this.setDisplayMode(DISPLAY_MODES.OFF);
        });
    }

    updateTimeDisplay(hour = this.currentHour) {
        const display = document.getElementById('time-display');
        if (display) {
            const startHour = hour.toString().padStart(2, '0');
            const endHour = (hour + 1).toString().padStart(2, '0');
            display.textContent = `${startHour}:00 - ${endHour}:00`;
        }
    }

    changeHour(hour) {
        this.currentHour = hour;
        
        // UI 업데이트
        const slider = document.getElementById('time-slider');
        if (slider) slider.value = hour;
        
        this.updateTimeDisplay(hour);
        
        // 시간 버튼 활성화
        document.querySelectorAll('.time-button').forEach((btn, index) => {
            btn.classList.toggle('active', index === hour);
        });
        
        // 이벤트 발생
        this.eventBus.emit('time:change', hour);
    }

    setDisplayMode(mode) {
        this.displayMode = mode;
        
        // 버튼 상태 업데이트
        document.querySelectorAll('[id^="btn-mode-"]').forEach(btn => {
            btn.classList.remove('active');
        });
        
        if (mode === DISPLAY_MODES.MARKER) {
            document.getElementById('btn-mode-marker')?.classList.add('active');
        } else if (mode === DISPLAY_MODES.OFF) {
            document.getElementById('btn-mode-off')?.classList.add('active');
        }
        
        this.eventBus.emit('display:mode', mode);
    }
}
