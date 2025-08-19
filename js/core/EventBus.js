// js/core/EventBus.js - 이벤트 시스템
export class EventBus {
    constructor() {
        this.events = {};
        this.eventHistory = [];
        this.maxHistorySize = 100;
    }

    /**
     * 이벤트 리스너 등록
     */
    on(event, callback, context = null) {
        if (!this.events[event]) {
            this.events[event] = [];
        }
        
        this.events[event].push({
            callback,
            context,
            once: false
        });
        
        return this;
    }

    /**
     * 한 번만 실행되는 이벤트 리스너
     */
    once(event, callback, context = null) {
        if (!this.events[event]) {
            this.events[event] = [];
        }
        
        this.events[event].push({
            callback,
            context,
            once: true
        });
        
        return this;
    }

    /**
     * 이벤트 리스너 제거
     */
    off(event, callback = null) {
        if (!this.events[event]) return this;
        
        if (!callback) {
            delete this.events[event];
        } else {
            this.events[event] = this.events[event].filter(
                listener => listener.callback !== callback
            );
        }
        
        return this;
    }

    /**
     * 이벤트 발생
     */
    emit(event, data = null) {
        // 이벤트 히스토리 저장
        this.addToHistory(event, data);
        
        if (!this.events[event]) return this;
        
        const listeners = [...this.events[event]];
        
        listeners.forEach(listener => {
            try {
                if (listener.context) {
                    listener.callback.call(listener.context, data);
                } else {
                    listener.callback(data);
                }
                
                if (listener.once) {
                    this.off(event, listener.callback);
                }
            } catch (error) {
                console.error(`Error in event listener for ${event}:`, error);
            }
        });
        
        return this;
    }

    /**
     * 이벤트 히스토리에 추가
     */
    addToHistory(event, data) {
        this.eventHistory.push({
            event,
            data,
            timestamp: Date.now()
        });
        
        if (this.eventHistory.length > this.maxHistorySize) {
            this.eventHistory.shift();
        }
    }

    /**
     * 이벤트 히스토리 조회
     */
    getHistory(event = null) {
        if (event) {
            return this.eventHistory.filter(item => item.event === event);
        }
        return [...this.eventHistory];
    }

    /**
     * 모든 이벤트 리스너 제거
     */
    clear() {
        this.events = {};
        this.eventHistory = [];
        return this;
    }

    /**
     * 등록된 이벤트 목록 조회
     */
    getEvents() {
        return Object.keys(this.events);
    }

    /**
     * 특정 이벤트의 리스너 수 조회
     */
    getListenerCount(event) {
        return this.events[event] ? this.events[event].length : 0;
    }
}
