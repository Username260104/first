import { Config } from './Config.js';

/**
 * 하단 좌측의 기도 로그를 업데이트하고 관리하는 클래스
 */
export class LogManager {
    constructor(listElementId) {
        this.listElement = document.getElementById(listElementId);
        this.logs = [];
    }

    /**
     * 새로운 기도 메시지를 DOM과 내부 배열에 추가합니다.
     * @param {string} text - 입력된 기도 문구
     */
    addLog(text) {
        if (!text || text.trim() === '') return;

        // 1. 새 로그 요소 생성
        const li = document.createElement('li');
        li.className = 'log-item';
        li.textContent = `• ${text}`;

        // 2. DOM에 추가 (맨 아래에 추가)
        this.listElement.appendChild(li);
        this.logs.push(li);

        // 3. 최대 길이 초과 시, 가장 오래된(위쪽) 요소 제거 처리
        if (this.logs.length > Config.MAX_LOGS) {
            const oldestLog = this.logs.shift(); // 큐에서 꺼냄

            // 바로 삭제하지 않고 페이드아웃 애니메이션 적용
            oldestLog.classList.add('fade-out');

            // 애니메이션 지속 시간 후 DOM에서 완전히 제거
            setTimeout(() => {
                if (oldestLog.parentNode) {
                    oldestLog.parentNode.removeChild(oldestLog);
                }
            }, 500); // .log-item css의 transition 시간과 맞춤
        }
    }
}
