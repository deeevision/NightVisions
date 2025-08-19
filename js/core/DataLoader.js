
// js/core/DataLoader.js - 데이터 로드 클래스
import { ROUTE_DIRECTION_RULES, STATION_COORDINATES, ROUTE_BASE_COORDS } from '../config/routeConfig.js';
import { parseExcelToJSON, generateSampleData } from '../utils/dataParser.js';

export class DataLoader {
    constructor(eventBus) {
        this.eventBus = eventBus;
        this.cachedData = null;
        this.isLoading = false;
    }

    /**
     * Excel 파일 로드 - 파일 타입 자동 감지
     */
    async loadExcelFile(file) {
        if (this.isLoading) {
            console.warn('Already loading data');
            return null;
        }

        this.isLoading = true;
        
        try {
            const data = await this.readExcelFile(file);
            const fileType = this.detectFileType(data, file.name);
            
            console.log(`File ${file.name} detected as: ${fileType}`);
            
            let stations = [];
            
            switch(fileType) {
                case 'master':
                    // 정류소 마스터 데이터
                    stations = this.parseStationMasterData(data);
                    this.masterStations = stations; // 마스터 데이터 저장
                    break;
                    
                case 'timeseries':
                    // 시간대별 승하차 데이터
                    if (this.masterStations && this.masterStations.length > 0) {
                        // 마스터 데이터가 있으면 병합
                        stations = this.mergeTimeSeriesWithMaster(data);
                    } else {
                        // 마스터 데이터 없이 독립적으로 파싱
                        stations = this.parseTimeSeriesData(data);
                    }
                    break;
                    
                default:
                    throw new Error('인식할 수 없는 파일 형식');
            }
            
            if (stations && stations.length > 0) {
                this.cachedData = stations;
                this.eventBus.emit('data:loaded', stations);
                return stations;
            } else {
                throw new Error('No valid data found in file');
            }
        } catch (error) {
            this.eventBus.emit('error', {
                type: 'data:load',
                message: error.message
            });
            throw error;
        } finally {
            this.isLoading = false;
        }
    }

    /**
     * 파일 타입 감지
     */
    detectFileType(jsonData, fileName) {
        if (!jsonData || jsonData.length < 2) return 'unknown';
        
        const headers = jsonData[0];
        
        // 파일명으로 힌트 얻기
        if (fileName.toLowerCase().includes('station') || fileName.toLowerCase().includes('정류')) {
            return 'master';
        }
        
        if (fileName.match(/\d{4}[-_]\d{2}/)) { // 2024_11 같은 패턴
            return 'timeseries';
        }
        
        // 헤더로 판별
        const hasCoordinates = headers.some(h => 
            h && (h.includes('X좌표') || h.includes('Y좌표') || h.includes('위도') || h.includes('경도'))
        );
        
        const hasTimeData = headers.some(h => 
            h && (h.includes('시승차') || h.includes('시하차'))
        );
        
        if (hasCoordinates) return 'master';
        if (hasTimeData) return 'timeseries';
        
        return 'unknown';
    }

    /**
     * 시간대별 데이터를 마스터 데이터와 병합
     */
    mergeTimeSeriesWithMaster(timeSeriesData) {
        const headers = timeSeriesData[0];
        const mergedStations = [];
        
        // 시간대별 컬럼 찾기
        const timeColumns = this.findTimeColumns(headers);
        
        // 컬럼 인덱스
        const colIndex = {
            route: this.findColumnIndex(headers, ['노선명', '노선번호', '노선ID']),
            arsId: this.findColumnIndex(headers, ['버스정류장ARS번호', 'ARS_ID', 'ARS번호']),
            name: this.findColumnIndex(headers, ['역명', '정류소명', '정류장명']),
            stationId: this.findColumnIndex(headers, ['표준버스정류장ID', '정류장ID'])
        };
        
        // 마스터 데이터를 맵으로 변환 (빠른 검색)
        const masterMap = new Map();
        this.masterStations.forEach(station => {
            // 여러 키로 매핑 (ARS ID, 노선+정류소명 등)
            if (station.arsId && station.arsId !== '~') {
                masterMap.set(station.arsId, station);
            }
            // 노선명 + 정류소명으로도 매핑
            const key = `${station.route}_${station.name}`;
            masterMap.set(key, station);
        });
        
        // 시간대별 데이터 처리
        timeSeriesData.slice(1).forEach(row => {
            const routeName = row[colIndex.route];
            const arsId = String(row[colIndex.arsId] || '').trim();
            const stationName = row[colIndex.name];
            const stationId = row[colIndex.stationId];
            
            if (!routeName || !stationName) return;
            
            // 마스터 데이터에서 매칭되는 정류소 찾기
            let masterStation = null;
            
            // 1. ARS ID로 찾기
            if (arsId && arsId !== '~') {
                masterStation = masterMap.get(arsId);
            }
            
            // 2. 노선명 + 정류소명으로 찾기
            if (!masterStation) {
                const key = `${routeName}_${stationName}`;
                masterStation = masterMap.get(key);
            }
            
            // 3. 정류소명으로만 찾기 (같은 노선)
            if (!masterStation) {
                masterStation = this.masterStations.find(s => 
                    s.route === routeName && s.name === stationName
                );
            }
            
            // 마스터 데이터를 찾았으면 병합
            if (masterStation) {
                // 시간대별 데이터 수집
                const hourlyData = {};
                for (let hour = 0; hour <= 5; hour++) {
                    if (timeColumns[hour]) {
                        hourlyData[hour] = {
                            boarding: parseInt(row[timeColumns[hour].boarding] || 0),
                            alighting: parseInt(row[timeColumns[hour].alighting] || 0)
                        };
                    } else {
                        hourlyData[hour] = { boarding: 0, alighting: 0 };
                    }
                }
                
                // 마스터 데이터와 병합
                mergedStations.push({
                    ...masterStation, // 마스터 데이터의 모든 필드 (좌표, 순번 등)
                    hourlyData: hourlyData,
                    boarding: hourlyData[0].boarding,
                    alighting: hourlyData[0].alighting
                });
                
                console.log(`Matched: ${routeName} - ${stationName} with coordinates`);
            } else {
                console.warn(`No master data found for: ${routeName} - ${stationName}`);
            }
        });
        
        console.log(`Merged ${mergedStations.length} stations with time series data`);
        return mergedStations;
    }

    /**
     * 여러 파일 통합 로드
     */
    async loadMultipleFiles(files) {
        const fileArray = Array.from(files);
        
        // 파일 타입별로 분류
        const masterFiles = [];
        const timeSeriesFiles = [];
        
        for (const file of fileArray) {
            const data = await this.readExcelFile(file);
            const fileType = this.detectFileType(data, file.name);
            
            if (fileType === 'master') {
                masterFiles.push({ file, data });
            } else if (fileType === 'timeseries') {
                timeSeriesFiles.push({ file, data });
            }
        }
        
        // 1. 먼저 마스터 데이터 로드
        if (masterFiles.length > 0) {
            console.log('Loading master station data...');
            let allMasterStations = [];
            
            for (const { data } of masterFiles) {
                const stations = this.parseStationMasterData(data);
                allMasterStations = allMasterStations.concat(stations);
            }
            
            this.masterStations = allMasterStations;
            console.log(`Loaded ${this.masterStations.length} master stations`);
        }
        
        // 2. 시간대별 데이터 로드 및 병합
        let finalStations = [];
        
        if (timeSeriesFiles.length > 0 && this.masterStations) {
            console.log('Loading and merging time series data...');
            
            for (const { data } of timeSeriesFiles) {
                const mergedStations = this.mergeTimeSeriesWithMaster(data);
                finalStations = finalStations.concat(mergedStations);
            }
        } else if (this.masterStations) {
            // 시간대별 데이터가 없으면 마스터 데이터만 사용 (더미 시간 데이터 생성)
            finalStations = this.masterStations.map(station => ({
                ...station,
                hourlyData: this.generateHourlyData(station.sequence),
                boarding: 100,
                alighting: 50
            }));
        }
        
        return finalStations;
    }

    /**
     * Excel 파일 읽기
     */
    readExcelFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                    const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
                    resolve(jsonData);
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }

    /**
     * Excel 데이터 파싱
     */
    parseExcelData(jsonData) {
        if (!jsonData || jsonData.length < 2) {
            return [];
        }

        const headers = jsonData[0];
        console.log('Headers:', headers);
        
        // 파일 형식 판별
        const hasCoordinates = headers.some(h => 
            h && (h.includes('X좌표') || h.includes('Y좌표'))
        );
        
        const hasTimeData = headers.some(h => 
            h && (h.includes('시승차') || h.includes('시하차'))
        );
        
        if (hasCoordinates) {
            return this.parseStationMasterData(jsonData);
        } else if (hasTimeData) {
            return this.parseTimeSeriesData(jsonData);
        } else {
            console.error('Unrecognized file format');
            return [];
        }
    }

    /**
     * 정류소 마스터 데이터 파싱
     */
    parseStationMasterData(jsonData) {
        const headers = jsonData[0];
        const stations = [];
        
        // 컬럼 인덱스 찾기
        const colIndex = {
            route: this.findColumnIndex(headers, ['노선명', '노선번호']),
            sequence: this.findColumnIndex(headers, ['순번', '순서']),
            arsId: this.findColumnIndex(headers, ['ARS_ID', '버스정류장ARS번호']),
            name: this.findColumnIndex(headers, ['정류소명', '역명']),
            x: this.findColumnIndex(headers, ['X좌표']),
            y: this.findColumnIndex(headers, ['Y좌표'])
        };
        
        jsonData.slice(1).forEach(row => {
            const routeName = row[colIndex.route];
            const sequence = parseInt(row[colIndex.sequence]) || 0;
            const arsId = String(row[colIndex.arsId] || '');
            const stationName = row[colIndex.name];
            const x = parseFloat(row[colIndex.x]);
            const y = parseFloat(row[colIndex.y]);
            
            if (!routeName || !stationName || isNaN(x) || isNaN(y)) return;
            
            // 상행/하행 결정
            const direction = this.determineDirection(routeName, sequence);
            
            // 시간대별 데이터 생성
            const hourlyData = this.generateHourlyData(sequence);
            
            stations.push({
                route: routeName,
                name: stationName,
                arsId: arsId,
                sequence: sequence,
                x: x,
                y: y,
                direction: direction,
                hourlyData: hourlyData,
                boarding: hourlyData[0].boarding,
                alighting: hourlyData[0].alighting
            });
        });
        
        return stations;
    }

    /**
     * 시간대별 승하차 데이터 파싱
     */
    parseTimeSeriesData(jsonData) {
        const headers = jsonData[0];
        const stations = [];
        
        // 시간대별 컬럼 인덱스 찾기
        const timeColumns = this.findTimeColumns(headers);
        
        // 기본 컬럼 인덱스
        const colIndex = {
            route: this.findColumnIndex(headers, ['노선명', '노선번호']),
            arsId: this.findColumnIndex(headers, ['버스정류장ARS번호', 'ARS_ID']),
            name: this.findColumnIndex(headers, ['역명', '정류소명']),
            stationId: this.findColumnIndex(headers, ['표준버스정류장ID'])
        };
        
        const routeSequences = {};
        
        jsonData.slice(1).forEach(row => {
            const routeName = row[colIndex.route];
            const arsId = String(row[colIndex.arsId] || '');
            const stationName = row[colIndex.name];
            
            if (!routeName || !stationName) return;
            
            // 노선별 순번 생성
            if (!routeSequences[routeName]) {
                routeSequences[routeName] = 0;
            }
            routeSequences[routeName]++;
            const sequence = routeSequences[routeName];
            
            // 좌표 결정
            const coords = this.getStationCoordinates(arsId, routeName, sequence);
            
            // 방향 결정
            const direction = this.determineDirection(routeName, sequence);
            
            // 시간대별 데이터 수집
            const hourlyData = {};
            for (let hour = 0; hour <= 5; hour++) {
                if (timeColumns[hour]) {
                    hourlyData[hour] = {
                        boarding: parseInt(row[timeColumns[hour].boarding] || 0),
                        alighting: parseInt(row[timeColumns[hour].alighting] || 0)
                    };
                } else {
                    hourlyData[hour] = { boarding: 0, alighting: 0 };
                }
            }
            
            stations.push({
                route: routeName,
                name: stationName,
                arsId: arsId,
                sequence: sequence,
                x: coords.x,
                y: coords.y,
                direction: direction,
                hourlyData: hourlyData,
                boarding: hourlyData[0].boarding,
                alighting: hourlyData[0].alighting
            });
        });
        
        return stations;
    }

    /**
     * 컬럼 인덱스 찾기
     */
    findColumnIndex(headers, names) {
        for (const name of names) {
            const index = headers.indexOf(name);
            if (index !== -1) return index;
        }
        return -1;
    }

    /**
     * 시간대별 컬럼 찾기
     */
    findTimeColumns(headers) {
        const timeColumns = {};
        
        headers.forEach((header, index) => {
            if (!header) return;
            
            for (let h = 0; h <= 5; h++) {
                const hourStr = h === 0 ? '00' : h.toString();
                if (header.includes(hourStr + '시승차')) {
                    if (!timeColumns[h]) timeColumns[h] = {};
                    timeColumns[h].boarding = index;
                } else if (header.includes(hourStr + '시하차')) {
                    if (!timeColumns[h]) timeColumns[h] = {};
                    timeColumns[h].alighting = index;
                }
            }
        });
        
        return timeColumns;
    }

    /**
     * 방향 결정
     */
    determineDirection(routeName, sequence) {
        const rule = ROUTE_DIRECTION_RULES[routeName];
        if (rule && sequence > 0) {
            return sequence <= rule.upMaxSequence ? '상행' : '하행';
        }
        return sequence % 2 === 1 ? '상행' : '하행';
    }

    /**
     * 정류소 좌표 획득
     */
    getStationCoordinates(arsId, routeName, sequence) {
        // 미리 정의된 좌표 확인
        if (STATION_COORDINATES[arsId]) {
            const coord = STATION_COORDINATES[arsId];
            return { x: coord.x, y: coord.y };
        }
        
        // 노선별 기본 좌표 + 오프셋
        const baseCoord = ROUTE_BASE_COORDS[routeName] || { x: 127.0000, y: 37.5000 };
        const angle = (sequence * Math.PI * 2) / 50;
        const radius = 0.05 + (sequence % 10) * 0.005;
        
        return {
            x: baseCoord.x + Math.cos(angle) * radius,
            y: baseCoord.y + Math.sin(angle) * radius * 0.7
        };
    }

    /**
     * 시간대별 더미 데이터 생성
     */
    generateHourlyData(sequence) {
        const hourlyData = {};
        
        for (let hour = 0; hour <= 5; hour++) {
            const baseBoarding = Math.floor(Math.random() * 300) + 50;
            const baseAlighting = Math.floor(Math.random() * 200) + 30;
            
            // 시간대별 가중치
            let timeFactor = 1;
            if (hour === 0 || hour === 1) timeFactor = 1.5;
            else if (hour === 2 || hour === 3) timeFactor = 1.2;
            else timeFactor = 0.8;
            
            hourlyData[hour] = {
                boarding: Math.floor(baseBoarding * timeFactor),
                alighting: Math.floor(baseAlighting * timeFactor)
            };
        }
        
        return hourlyData;
    }

    /**
     * 샘플 데이터 로드
     */
    async loadSampleData() {
        try {
            const sampleData = this.generateCompleteSampleData();
            this.cachedData = sampleData;
            this.eventBus.emit('data:loaded', sampleData);
            return sampleData;
        } catch (error) {
            this.eventBus.emit('error', {
                type: 'sample:load',
                message: error.message
            });
            throw error;
        }
    }

    /**
     * 완전한 샘플 데이터 생성
     */
    generateCompleteSampleData() {
        const sampleData = [];
        
        // N37 노선 상행/하행 샘플
        const n37Stations = [
            { name: "복정역", x: 127.1276, y: 37.4699, arsId: "24503", seq: 1 },
            { name: "장지역", x: 127.1261, y: 37.4790, arsId: "24015", seq: 2 },
            { name: "문정역", x: 127.1247, y: 37.4821, arsId: "24013", seq: 3 },
            { name: "가락시장", x: 127.1180, y: 37.4920, arsId: "24020", seq: 10 },
            { name: "강남역", x: 127.0276, y: 37.4982, arsId: "23284", seq: 20 },
            { name: "신사역", x: 127.0207, y: 37.5153, arsId: "22822", seq: 25 },
            { name: "시청역", x: 126.9772, y: 37.5661, arsId: "01154", seq: 35 },
            { name: "진관차고지", x: 126.9217, y: 37.6470, arsId: "12470", seq: 55 }
        ];

        // N37 상행
        n37Stations.forEach(st => {
            sampleData.push({
                route: "N37",
                name: st.name,
                x: st.x,
                y: st.y,
                arsId: st.arsId,
                sequence: st.seq,
                direction: "상행",
                hourlyData: this.generateHourlyDataForStation(st.seq),
                boarding: 100 + Math.floor(Math.random() * 500),
                alighting: 50 + Math.floor(Math.random() * 300)
            });
        });

        // N37 하행 (역순 + sequence 조정)
        n37Stations.reverse().forEach((st, idx) => {
            sampleData.push({
                route: "N37",
                name: st.name,
                x: st.x,
                y: st.y,
                arsId: st.arsId + "R",
                sequence: 56 + idx,
                direction: "하행",
                hourlyData: this.generateHourlyDataForStation(56 + idx),
                boarding: 100 + Math.floor(Math.random() * 500),
                alighting: 50 + Math.floor(Math.random() * 300)
            });
        });

        // N13 노선 샘플
        const n13Stations = [
            { name: "노원역", x: 127.0611, y: 37.6552, arsId: "11020", seq: 1 },
            { name: "상계역", x: 127.0730, y: 37.6396, arsId: "11021", seq: 5 },
            { name: "쌍문역", x: 127.0347, y: 37.6489, arsId: "11025", seq: 10 },
            { name: "수유역", x: 127.0254, y: 37.6377, arsId: "11030", seq: 15 },
            { name: "미아역", x: 127.0260, y: 37.6263, arsId: "11035", seq: 20 }
        ];

        // N13 상행
        n13Stations.forEach(st => {
            sampleData.push({
                route: "N13",
                name: st.name,
                x: st.x,
                y: st.y,
                arsId: st.arsId,
                sequence: st.seq,
                direction: "상행",
                hourlyData: this.generateHourlyDataForStation(st.seq),
                boarding: 80 + Math.floor(Math.random() * 400),
                alighting: 40 + Math.floor(Math.random() * 200)
            });
        });

        // N13 하행
        n13Stations.reverse().forEach((st, idx) => {
            sampleData.push({
                route: "N13",
                name: st.name,
                x: st.x,
                y: st.y,
                arsId: st.arsId + "R",
                sequence: 51 + idx,
                direction: "하행",
                hourlyData: this.generateHourlyDataForStation(51 + idx),
                boarding: 80 + Math.floor(Math.random() * 400),
                alighting: 40 + Math.floor(Math.random() * 200)
            });
        });

        return sampleData;
    }

    /**
     * 정류소별 시간대 데이터 생성
     */
    generateHourlyDataForStation(sequence) {
        const hourlyData = {};
        
        for (let hour = 0; hour <= 5; hour++) {
            // 주요 정류소(강남역 등)는 더 많은 승객
            const isMajorStation = sequence === 20 || sequence === 35 || sequence === 1;
            const baseFactor = isMajorStation ? 3 : 1;
            
            const baseBoarding = Math.floor(Math.random() * 200 * baseFactor) + 50;
            const baseAlighting = Math.floor(Math.random() * 150 * baseFactor) + 30;
            
            // 시간대별 가중치 (0-1시가 가장 붐빔)
            let timeFactor = 1;
            if (hour === 0 || hour === 1) timeFactor = 1.5;
            else if (hour === 2 || hour === 3) timeFactor = 1.2;
            else timeFactor = 0.8;
            
            hourlyData[hour] = {
                boarding: Math.floor(baseBoarding * timeFactor),
                alighting: Math.floor(baseAlighting * timeFactor)
            };
        }
        
        return hourlyData;
    }

    /**
     * 캐시된 데이터 반환
     */
    getCachedData() {
        return this.cachedData;
    }

    /**
     * 데이터 초기화
     */
    clearData() {
        this.cachedData = null;
        this.eventBus.emit('data:cleared');
    }
}