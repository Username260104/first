import { Particle } from './Particle.js';
import { Config } from './Config.js';

/**
 * 캔버스와 모든 파티클의 렌더링 사이클 (System)을 제어하는 클래스
 */
export class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.lastTime = performance.now();

        // 리사이즈 이벤트 바인딩
        window.addEventListener('resize', this.resize.bind(this));
        this.resize();

        // 렌더링 루프 시작
        this.animate();
    }

    /**
     * 캔버스 크기를 창의 크기에 맞게 조절합니다.
     */
    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        // 고해상도 디스플레이(Retina 등) 선명도 보정을 위한 DPR 적용 (선택적 최적화)
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;

        this.ctx.scale(dpr, dpr);
    }

    /**
     * 기도 이벤트 발생 시 지정된 위치(`x`, `y`)에 파티클을 생성합니다.
     * 최대 파티클 개수를 넘지 않도록 안전 조치를 취합니다.
     */
    spawnParticles(x, y, isExplosion = false) {
        // 생성할 개수 결정
        let count = Math.floor(Math.random() * (Config.PARTICLE_COUNT_MAX - Config.PARTICLE_COUNT_MIN + 1)) + Config.PARTICLE_COUNT_MIN;
        if (isExplosion) {
            count = Math.floor(count * 2.5); // 폭발 시 파티클 양 증폭
        }

        for (let i = 0; i < count; i++) {
            if (this.particles.length >= Config.MAX_PARTICLES) {
                break; // 최대 개수 초과 시 스폰 중지
            }

            // 배열에서 이모지를 확률 또는 순열로 선택 (기본은 🙏 위주로)
            const isDefaultEmoji = Math.random() > 0.4; // 60% 확률로 첫 번째 배열 요소(🙏)
            const emoji = isDefaultEmoji
                ? Config.EMOJIS[0]
                : Config.EMOJIS[Math.floor(Math.random() * Config.EMOJIS.length)];

            // 약간의 시작 위치 분산
            const offsetX = x + (Math.random() - 0.5) * 40;
            const offsetY = y + (Math.random() - 0.5) * 40;

            const particle = new Particle(offsetX, offsetY, emoji);

            // 폭발 모드일 경우: 이동 범위를 360도로 넓히고 속도를 높임
            if (isExplosion) {
                const angle = Math.random() * Math.PI * 2; // 0 ~ 360도 전체
                const speed = Math.random() * 8 + 4; // 속도 대폭 상향 (4 ~ 12)
                particle.vx = Math.cos(angle) * speed;
                particle.vy = Math.sin(angle) * speed;
                // 폭발은 위로만 솟구치는 것이 아니므로 중력 영향 축소
                particle.gravity = 0.01;
            }

            this.particles.push(particle);
        }
    }

    /**
     * requestAnimationFrame 애니메이션 루프
     */
    animate(currentTime = performance.now()) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        // 화면 지우기 (프레임 갱신)
        // fillRect 0,0 ~ width,height 대신 clearRect 사용으로 최적화 및 투명도 유지
        this.ctx.clearRect(0, 0, this.width, this.height);

        // 파티클 상태 갱신 및 렌더링
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update(deltaTime);
            p.draw(this.ctx);

            // 소멸된 파티클 제거
            if (p.isDead()) {
                this.particles.splice(i, 1);
            }
        }

        // 루프 순회
        requestAnimationFrame(this.animate.bind(this));
    }
}
