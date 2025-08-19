// js/utils/colors.js - 색상 관련 유틸리티
import { PASSENGER_LEVELS } from '../config/constants.js';

export function getPassengerLevel(total) {
    if (total >= 1000) return 'very-high';
    if (total >= 500) return 'high';
    if (total >= 100) return 'medium';
    if (total >= 50) return 'low';
    return 'very-low';
}

export function getPassengerColor(level) {
    const levelMap = {
        'very-high': PASSENGER_LEVELS.VERY_HIGH.color,
        'high': PASSENGER_LEVELS.HIGH.color,
        'medium': PASSENGER_LEVELS.MEDIUM.color,
        'low': PASSENGER_LEVELS.LOW.color,
        'very-low': PASSENGER_LEVELS.VERY_LOW.color
    };
    return levelMap[level] || PASSENGER_LEVELS.VERY_LOW.color;
}

export function hexToRgba(hex, alpha = 1) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return null;
    
    return `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})`;
}

export function generateGradient(color1, color2, steps = 10) {
    const gradient = [];
    for (let i = 0; i < steps; i++) {
        const ratio = i / (steps - 1);
        gradient.push(interpolateColor(color1, color2, ratio));
    }
    return gradient;
}

function interpolateColor(color1, color2, ratio) {
    const rgb1 = hexToRgb(color1);
    const rgb2 = hexToRgb(color2);
    
    const r = Math.round(rgb1.r + (rgb2.r - rgb1.r) * ratio);
    const g = Math.round(rgb1.g + (rgb2.g - rgb1.g) * ratio);
    const b = Math.round(rgb1.b + (rgb2.b - rgb1.b) * ratio);
    
    return rgbToHex(r, g, b);
}

function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

function rgbToHex(r, g, b) {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
