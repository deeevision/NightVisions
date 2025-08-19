// js/app.js - 메인 애플리케이션 진입점

import { MapManager } from './core/MapManager.js';
import { DataLoader } from './core/DataLoader.js';
import { EventBus } from './core/EventBus.js';
import { ControlPanel } from './components/ControlPanel.js';
import { InfoPanel } from './components/InfoPanel.js';
import { Legend } from './components/Legend.js';
import { RouteService } from './services/RouteService.js';
import { MarkerService } from './services/MarkerService.js';
import { APP_CONFIG } from './config/constants.js';

/**
 * 서울 심야버스 지도 애플리케이션
 */
class SeoulNightBusApp {
    constructor() {
        this.eventBus = new EventBus();
        this.mapManager = null;
        this.dataLoader = null;
        this.routeService = null;
        this.markerService = null;
        this.components = {};
        this.currentHour = 0;
        this.isInitialized = false;
    }

    /**
     * 애플리케이션 초기화
     */
    async init() {
        try {
            console.log('Initializing Seoul Night Bus App...');
            
            // 지도 매니저 초기화
            this.mapManager = new MapManager('map_div', this.eventBus);
            await this.mapManager.init();
            
            // 서비스 초기화
            this.dataLoader = new DataLoader(this.eventBus);
            this.routeService = new RouteService(this.eventBus);
            this.markerService = new MarkerService(this.mapManager.getMap(), this.eventBus);
            
            // UI 컴포넌트 초기화
            this.initComponents();
            
            // 이벤트 리스너 설정
            this.setupEventListeners();
            
            // DOM 이벤트 바인딩
            this.bindDOMEvents();
            
            this.isInitialized = true;
            console.log('Seoul Night Bus App initialized successfully');
            
            // 초기 상태 메시지
            this.updateStatus('애플리케이션이 준비되었습니다. 데이터를 로드해주세요.', 'info');
            
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.updateStatus('애플리케이션 초기화 실패: ' + error.message, 'error');
        }
    }

    /**
     * UI 컴포넌트 초기화
     */
    initComponents() {
        // 컨트롤 패널
        this.components.controlPanel = new ControlPanel(
            document.getElementById('control-panel'),
            this.eventBus
        );
        
        // 정보 패널
        this.components.infoPanel = new InfoPanel(
            document.getElementById('info-panel'),
            this.eventBus
        );
        
        // 범례
        this.components.legend = new Legend(
            document.getElementById('legend'),
            this.eventBus
        );
        
        // 컴포넌트 렌더링
        Object.values(this.components).forEach(component => {
            component.render();
        });
    }

    /**
     * 이벤트 리스너 설정
     */
    setupEventListeners() {
        // 시간 변경 이벤트
        this.eventBus.on('time:change', (hour) => {
            this.currentHour = hour;
            this.updateMarkersForCurrentHour();
        });
        
        // 노선 토글 이벤트
        this.eventBus.on('route:toggle', (routeKey) => {
            this.routeService.toggleRoute(routeKey);
            this.updateMarkers();
        });
        
        // 방향 필터 이벤트
        this.eventBus.on('direction:filter', (direction) => {
            this.routeService.filterByDirection(direction);
            this.updateMarkers();
        });
        
        // 표시 모드 변경 이벤트
        this.eventBus.on('display:mode', (mode) => {
            this.markerService.setDisplayMode(mode);
            this.updateMarkers();
        });
        
        // 데이터 로드 완료 이벤트
        this.eventBus.on('data:loaded', (data) => {
            this.handleDataLoaded(data);
        });
        
        // 정류소 클릭 이벤트
        this.eventBus.on('station:click', (stationData) => {
            this.showStationInfo(stationData);
        });
        
        // 에러 이벤트
        this.eventBus.on('error', (error) => {
            this.handleError(error);
        });
    }

    /**
     * DOM 이벤트 바인딩
     */
    bindDOMEvents() {
        // 파일 로드 버튼
        const loadFileBtn = document.getElementById('loadFileBtn');
        if (loadFileBtn) {
            loadFileBtn.addEventListener('click', () => this.loadExcelFile());
        }
        
        // 샘플 데이터 로드 버튼 (있는 경우에만)
        const loadSampleBtn = document.getElementById('loadSampleBtn');
        if (loadSampleBtn) {
            loadSampleBtn.addEventListener('click', () => this.loadSampleData());
        }
        
        // 파일 입력 변경 감지
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    // 여러 파일 선택 시 파일 목록 표시
                    const fileNames = Array.from(e.target.files).map(f => f.name);
                    this.updateFileStatus(`${fileNames.length}개 파일 선택됨`, 'ready');
                    this.displayFileList(fileNames);
                }
            });
        }
        
        // 드래그 앤 드롭 지원
        this.setupDragAndDrop();
    }

    /**
     * 드래그 앤 드롭 설정
     */
    setupDragAndDrop() {
        const fileContainer = document.getElementById('file-input-container');
        if (!fileContainer) return;

        fileContainer.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileContainer.classList.add('dragover');
        });

        fileContainer.addEventListener('dragleave', (e) => {
            e.preventDefault();
            fileContainer.classList.remove('dragover');
        });

        fileContainer.addEventListener('drop', (e) => {
            e.preventDefault();
            fileContainer.classList.remove('dragover');
            
            const files = Array.from(e.dataTransfer.files).filter(f => 
                f.name.endsWith('.xlsx') || f.name.endsWith('.xls')
            );
            
            if (files.length > 0) {
                const fileInput = document.getElementById('fileInput');
                const dt = new DataTransfer();
                files.forEach(file => dt.items.add(file));
                fileInput.files = dt.files;
                
                const fileNames = files.map(f => f.name);
                this.updateFileStatus(`${fileNames.length}개 파일 드롭됨`, 'ready');
                this.displayFileList(fileNames);
            } else {
                alert('Excel 파일(.xlsx, .xls)만 지원됩니다.');
            }
        });
    }

    /**
     * 파일 목록 표시
     */
    displayFileList(fileNames) {
        const fileListDiv = document.getElementById('file-list');
        if (fileListDiv) {
            fileListDiv.innerHTML = '<strong>선택된 파일:</strong><br>' + 
                fileNames.map(name => `• ${name}`).join('<br>');
        }
    }

    /**
     * Excel 파일 로드 (여러 파일 지원)
     */
    async loadExcelFile() {
        const fileInput = document.getElementById('fileInput');
        const files = fileInput?.files;
        
        if (!files || files.length === 0) {
            alert('파일을 선택해주세요.');
            return;
        }
        
        try {
            this.updateFileStatus('파일 분석 중...', 'loading');
            
            // 파일이 여러 개인 경우 통합 로드
            if (files.length > 1) {
                const stations = await this.dataLoader.loadMultipleFiles(files);
                
                if (stations && stations.length > 0) {
                    this.updateFileStatus(`✓ ${stations.length}개 정류소 통합 완료`, 'success');
                    this.handleDataLoaded(stations);
                } else {
                    throw new Error('데이터 병합에 실패했습니다.');
                }
            } else {
                // 단일 파일 처리
                const file = files[0];
                this.updateFileStatus(`${file.name} 처리 중...`, 'loading');
                
                const data = await this.dataLoader.loadExcelFile(file);
                if (data && data.length > 0) {
                    this.updateFileStatus(`✓ ${data.length}개 정류소 로드 완료`, 'success');
                } else {
                    throw new Error('유효한 데이터를 찾을 수 없습니다.');
                }
            }
        } catch (error) {
            console.error('Failed to load Excel file:', error);
            this.updateFileStatus('✗ 파일 로드 실패', 'error');
            alert('파일을 읽는 중 오류가 발생했습니다: ' + error.message);
        }
    }

    /**
     * 파일 선택 시 자동 분석
     */
    analyzeSelectedFiles(files) {
        const fileArray = Array.from(files);
        const analysis = {
            master: [],
            timeseries: [],
            unknown: []
        };
        
        fileArray.forEach(file => {
            const fileName = file.name.toLowerCase();
            
            if (fileName.includes('station') || fileName.includes('정류')) {
                analysis.master.push(file.name);
            } else if (fileName.match(/\d{4}[-_]\d{2}/)) {
                analysis.timeseries.push(file.name);
            } else {
                analysis.unknown.push(file.name);
            }
        });
        
        // 분석 결과 표시
        let message = '';
        if (analysis.master.length > 0) {
            message += `📍 정류소 마스터: ${analysis.master.join(', ')}<br>`;
        }
        if (analysis.timeseries.length > 0) {
            message += `📊 승하차 데이터: ${analysis.timeseries.join(', ')}<br>`;
        }
        if (analysis.unknown.length > 0) {
            message += `❓ 미확인: ${analysis.unknown.join(', ')}<br>`;
        }
        
        const fileListDiv = document.getElementById('file-list');
        if (fileListDiv) {
            fileListDiv.innerHTML = '<strong>파일 분석:</strong><br>' + message;
        }
        
        return analysis;
    }

    /**
     * DOM 이벤트 바인딩 수정
     */
    bindDOMEvents() {
        // 파일 로드 버튼
        const loadFileBtn = document.getElementById('loadFileBtn');
        if (loadFileBtn) {
            loadFileBtn.addEventListener('click', () => this.loadExcelFile());
        }
        
        // 샘플 데이터 로드 버튼 (있는 경우에만)
        const loadSampleBtn = document.getElementById('loadSampleBtn');
        if (loadSampleBtn) {
            loadSampleBtn.addEventListener('click', () => this.loadSampleData());
        }
        
        // 파일 입력 변경 감지
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    const files = e.target.files;
                    const fileNames = Array.from(files).map(f => f.name);
                    
                    // 파일 분석
                    this.analyzeSelectedFiles(files);
                    
                    // 상태 업데이트
                    if (files.length === 1) {
                        this.updateFileStatus(`${fileNames[0]} 선택됨`, 'ready');
                    } else {
                        this.updateFileStatus(`${files.length}개 파일 선택됨`, 'ready');
                        
                        // 여러 파일인 경우 자동 감지 메시지
                        const hasMaster = Array.from(files).some(f => 
                            f.name.toLowerCase().includes('station'));
                        const hasTimeSeries = Array.from(files).some(f => 
                            f.name.match(/\d{4}[-_]\d{2}/));
                        
                        if (hasMaster && hasTimeSeries) {
                            this.updateFileStatus('마스터 + 시간 데이터 감지됨', 'ready');
                        }
                    }
                }
            });
        }
        
        // 드래그 앤 드롭 지원
        this.setupDragAndDrop();
    }

    /**
     * 샘플 데이터 로드
     */
    async loadSampleData() {
        try {
            this.updateFileStatus('샘플 데이터 로드 중...', 'loading');
            const data = await this.dataLoader.loadSampleData();
            
            if (data && data.length > 0) {
                this.updateFileStatus(`✓ 샘플 데이터 로드 완료 (${data.length}개 정류소)`, 'success');
            }
        } catch (error) {
            console.error('Failed to load sample data:', error);
            this.updateFileStatus('✗ 샘플 데이터 로드 실패', 'error');
        }
    }

    /**
     * 데이터 로드 완료 처리
     */
    handleDataLoaded(data) {
        console.log('Processing loaded data:', data.length, 'stations');
        
        // 노선 데이터 처리
        this.routeService.processStationData(data);
        
        // 지도 범위 조정
        this.mapManager.fitBounds(data);
        
        // 폴리라인 생성
        this.createRoutePolylines();
        
        // 마커 생성
        this.updateMarkersForCurrentHour();
        
        // UI 업데이트
        this.updateUI();
        
        // 상태 업데이트
        const routeCount = this.routeService.getRouteCount();
        this.updateStatus(
            `총 ${routeCount}개 노선방향, ${data.length}개 정류소 로드됨`,
            'success'
        );
    }

    /**
     * 노선 폴리라인 생성
     */
    createRoutePolylines() {
        const routes = this.routeService.getAllRoutes();
        
        Object.values(routes).forEach(route => {
            if (route.stations.length < 2) return;
            
            try {
                // 기존 폴리라인 제거
                if (route.polylines && route.polylines.length > 0) {
                    route.polylines.forEach(polyline => {
                        try {
                            if (polyline && polyline.setMap) {
                                polyline.setMap(null);
                            }
                        } catch (error) {
                            console.warn('Error removing old polyline:', error);
                        }
                    });
                }
                
                // 순번대로 정렬
                const sortedStations = [...route.stations].sort((a, b) => a.sequence - b.sequence);
                
                // 폴리라인 생성
                const polyline = this.mapManager.createPolyline(sortedStations, {
                    strokeColor: route.color,
                    strokeWeight: route.direction === '상행' ? 6 : 5,
                    strokeOpacity: route.direction === '상행' ? 0.9 : 0.7,
                    strokeStyle: route.direction === '상행' ? 'solid' : 'dash',
                    visible: route.visible
                });
                
                if (polyline) {
                    route.polylines = [polyline];
                } else {
                    route.polylines = [];
                }
            } catch (error) {
                console.error('Error creating polyline for route:', route.name, error);
                route.polylines = [];
            }
        });
    }

    /**
     * 현재 시간대에 맞춰 마커 업데이트
     */
    updateMarkersForCurrentHour() {
        const routes = this.routeService.getAllRoutes();
        
        // 기존 마커 안전하게 제거
        try {
            this.markerService.clearAllMarkers();
        } catch (error) {
            console.warn('Error clearing markers:', error);
        }
        
        // 새 마커 생성
        Object.values(routes).forEach(route => {
            route.stations.forEach(station => {
                // 현재 시간대 데이터 적용
                const hourData = station.hourlyData[this.currentHour] || { boarding: 0, alighting: 0 };
                station.boarding = hourData.boarding;
                station.alighting = hourData.alighting;
                
                try {
                    // 마커 생성
                    const marker = this.markerService.createMarker(station, route);
                    
                    // 마커를 노선에 추가
                    if (!route.markers) route.markers = [];
                    route.markers.push(marker);
                    
                    // 표시 여부 설정
                    if (route.visible && marker) {
                        this.markerService.showMarker(marker);
                    }
                } catch (error) {
                    console.warn('Error creating marker:', error);
                }
            });
        });
        
        this.updateUI();
    }

    /**
     * 마커 업데이트
     */
    updateMarkers() {
        const routes = this.routeService.getAllRoutes();
        
        Object.values(routes).forEach(route => {
            // 마커 업데이트
            if (route.markers) {
                route.markers.forEach(marker => {
                    try {
                        if (route.visible) {
                            this.markerService.showMarker(marker);
                        } else {
                            this.markerService.hideMarker(marker);
                        }
                    } catch (error) {
                        console.warn('Marker update error:', error);
                    }
                });
            }
            
            // 폴리라인 업데이트 - setMap 대신 strokeOpacity 사용
            if (route.polylines) {
                route.polylines.forEach(polyline => {
                    try {
                        if (polyline) {
                            // setMap을 사용하지 않고 투명도로 제어
                            const opacity = route.visible ? 
                                (route.direction === '상행' ? 0.9 : 0.7) : 0;
                            
                            // setOptions가 있는 경우에만 사용
                            if (polyline.setOptions) {
                                polyline.setOptions({
                                    strokeOpacity: opacity
                                });
                            }
                        }
                    } catch (error) {
                        console.warn('Polyline update error:', error);
                    }
                });
            }
        });
        
        this.updateUI();
    }

    /**
     * 정류소 정보 표시
     */
    showStationInfo(data) {
        const { station, route } = data;
        this.mapManager.showInfoWindow(station, route, this.currentHour);
    }

    /**
     * UI 업데이트
     */
    updateUI() {
        // 노선 정보 업데이트
        const routes = this.routeService.getAllRoutes();
        const routeStats = this.routeService.getRouteStatistics(this.currentHour);
        
        // 이벤트 발생
        this.eventBus.emit('ui:update', {
            routes,
            statistics: routeStats,
            currentHour: this.currentHour
        });
    }

    /**
     * 파일 상태 업데이트
     */
    updateFileStatus(message, status) {
        const statusElement = document.getElementById('fileStatus');
        if (statusElement) {
            statusElement.textContent = message;
            statusElement.className = status;
        }
    }

    /**
     * 전체 상태 업데이트
     */
    updateStatus(message, type = 'info') {
        const resultElement = document.getElementById('result');
        if (resultElement) {
            resultElement.textContent = message;
            resultElement.className = `status-${type}`;
        }
    }

    /**
     * 에러 처리
     */
    handleError(error) {
        console.error('Application error:', error);
        this.updateStatus(`오류: ${error.message}`, 'error');
    }
}

// 애플리케이션 인스턴스 생성 및 초기화
document.addEventListener('DOMContentLoaded', async () => {
    window.app = new SeoulNightBusApp();
    await window.app.init();
});