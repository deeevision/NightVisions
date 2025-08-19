
// js/utils/dataParser.js - 데이터 파싱 유틸리티
export function parseExcelToJSON(buffer) {
    try {
        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        return XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
    } catch (error) {
        console.error('Excel parsing error:', error);
        throw new Error('Excel 파일 파싱 실패');
    }
}

export function generateSampleData() {
    return [
        // N37 상행 샘플 데이터
        {
            route: "N37",
            name: "복정역환승센터3번승강장",
            x: 127.1276,
            y: 37.4699,
            arsId: "24503",
            sequence: 1,
            direction: "상행",
            hourlyData: {
                0: { boarding: 120, alighting: 5 },
                1: { boarding: 80, alighting: 10 },
                2: { boarding: 200, alighting: 15 },
                3: { boarding: 150, alighting: 25 },
                4: { boarding: 100, alighting: 40 },
                5: { boarding: 60, alighting: 30 }
            },
            boarding: 120,
            alighting: 5
        },
        {
            route: "N37",
            name: "장지역.가든파이브",
            x: 127.1261,
            y: 37.4790,
            arsId: "24015",
            sequence: 2,
            direction: "상행",
            hourlyData: {
                0: { boarding: 200, alighting: 15 },
                1: { boarding: 150, alighting: 20 },
                2: { boarding: 300, alighting: 25 },
                3: { boarding: 250, alighting: 35 },
                4: { boarding: 180, alighting: 50 },
                5: { boarding: 120, alighting: 40 }
            },
            boarding: 200,
            alighting: 15
        },
        {
            route: "N37",
            name: "강남역",
            x: 127.0276,
            y: 37.4982,
            arsId: "23284",
            sequence: 20,
            direction: "상행",
            hourlyData: {
                0: { boarding: 1200, alighting: 200 },
                1: { boarding: 900, alighting: 150 },
                2: { boarding: 1500, alighting: 300 },
                3: { boarding: 1100, alighting: 250 },
                4: { boarding: 800, alighting: 400 },
                5: { boarding: 600, alighting: 300 }
            },
            boarding: 1200,
            alighting: 200
        },
        // N37 하행 샘플 데이터
        {
            route: "N37",
            name: "진관공영차고지",
            x: 126.9217,
            y: 37.6470,
            arsId: "12469",
            sequence: 56,
            direction: "하행",
            hourlyData: {
                0: { boarding: 500, alighting: 5 },
                1: { boarding: 400, alighting: 3 },
                2: { boarding: 600, alighting: 8 },
                3: { boarding: 450, alighting: 5 },
                4: { boarding: 300, alighting: 2 },
                5: { boarding: 200, alighting: 1 }
            },
            boarding: 500,
            alighting: 5
        },
        // N13 노선 샘플
        {
            route: "N13",
            name: "노원역",
            x: 127.0611,
            y: 37.6552,
            arsId: "11020",
            sequence: 1,
            direction: "상행",
            hourlyData: {
                0: { boarding: 600, alighting: 50 },
                1: { boarding: 450, alighting: 40 },
                2: { boarding: 800, alighting: 70 },
                3: { boarding: 650, alighting: 60 },
                4: { boarding: 500, alighting: 80 },
                5: { boarding: 350, alighting: 60 }
            },
            boarding: 600,
            alighting: 50
        }
    ];
}

export function validateStationData(data) {
    if (!Array.isArray(data)) return false;
    
    return data.every(station => {
        return station.route &&
               station.name &&
               typeof station.x === 'number' &&
               typeof station.y === 'number' &&
               station.direction &&
               station.hourlyData;
    });
}
