import { Config } from './Config.js';

/**
 * 개별 이모지 파티클 클래스
 * 이모지의 위치, 속도, 크기 및 생명 주기를 관리합니다.
 */
export class Particle {
    constructor(x, y, emoji) {
        // 발생 위치 초기화
        this.x = x;
        this.y = y;
        this.emoji = emoji;

        // 크기 랜덤 설정
        this.size = Math.random() * (Config.PARTICLE_SIZE_MAX - Config.PARTICLE_SIZE_MIN) + Config.PARTICLE_SIZE_MIN;

        // 이동 각도 및 속도 초기화 (위쪽으로 터져나가는 포물선 형태 고려)
        // 180도 ~ 360도 (위로 향함)
        const angle = Math.random() * Math.PI - Math.PI;
        const speed = Math.random() * 3 + 2; // 초기 속도 (2 ~ 5)

        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;

        // 중력 및 마찰 계수 (자연스러운 포물선/저항)
        this.gravity = (Math.random() * 0.05) + 0.02;
        this.friction = 0.98;

        // 회전 (나선형, 튀는 듯한 효과)
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 5; // -2.5 ~ 2.5

        // 수명 및 투명도 (밀리초)
        const maxLifeSpan = Math.random() * (Config.PARTICLE_LIFESPAN_MAX - Config.PARTICLE_LIFESPAN_MIN) + Config.PARTICLE_LIFESPAN_MIN;
        this.maxLife = maxLifeSpan;
        this.life = maxLifeSpan;
        this.alpha = 1;
    }

    /**
     * 프레임 간 델타타임을 입력받아 파티클의 상태를 갱신합니다.
     */
    update(deltaTime) {
        // 수명 감소
        this.life -= deltaTime;
        if (this.life < 0) this.life = 0;

        // 페이드 아웃 계산 (남은 생명력이 수명의 30% 이하일 때부터 서서히 투명해짐)
        const lifeRatio = this.life / this.maxLife;
        if (lifeRatio < 0.3) {
            this.alpha = lifeRatio / 0.3;
        }

        // 물리 연산: 마찰 적용 및 속도 변경
        this.vx *= this.friction;
        this.vy *= this.friction;

        // 중력 추가
        this.vy += this.gravity;

        // 위치 적용
        this.x += this.vx;
        this.y += this.vy;

        // 회전 갱신
        this.rotation += this.rotationSpeed;
    }

    /**
     * Canvas ctx에 파티클을 렌더링합니다.
     */
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180); // 라디안 각도로 회전
        ctx.font = `${this.size}px "Noto Sans KR", Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.emoji, 0, 0);
        ctx.restore();
    }

    /**
     * 소멸(Dead) 여부 확인
     */
    isDead() {
        return this.life <= 0 || this.alpha <= 0;
    }
}
