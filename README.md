# Access & Release Lab — RBAC × Helm

SolidJS 기반의 한국어 학습 SPA입니다. RBAC와 JWT 기반 접근 제어부터 EKS의 Helm 및 AWS Load Balancer Controller 운영까지 하나의 학습 흐름으로 정리합니다.

## 학습 모듈

- **RBAC & Security**: Kubernetes/EKS IAM 접근 경계, Spring Security 메서드 보안과 AOP, JWT, Supabase RLS, Lambda authorizer 및 익명 주체 보호
- **EKS & Helm**: Chart/Release/values, AWS Load Balancer Controller, ALB Ingress, 환경별 values, 검증·롤백·운영 점검

## 로컬 실행

요구 사항: Node.js 26 이상 (Active LTS), npm 11 이상

```bash
npm install
npm run dev
```

프로덕션 빌드:

```bash
npm run build
npm run preview
```

빌드는 TypeScript 검사 후 Vite 번들을 생성합니다. GitHub Actions에서도 동일한 `npm run build`를 실행합니다.

## GitHub Pages 배포

1. Repository **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 설정합니다.
2. `main` 브랜치에 push하거나 Actions에서 **Deploy Solid SPA to GitHub Pages**를 수동 실행합니다.
3. 배포 주소: https://notlikelion.github.io/rbac-helm-til/

Vite의 `base`는 프로젝트 페이지 경로 `/rbac-helm-til/`로 고정했습니다. 별도 history 라우터 없이 모듈 전환을 클라이언트 상태로 처리해 정적 호스팅에서 새로고침 404 위험을 줄였습니다.

## 배포 안정성

- Node.js 26 Active LTS 사용 (27은 Alpha이므로 프로덕션 빌드에서 제외)
- GitHub Actions 최신 major: checkout v7, setup-node v7
- TypeScript 검사와 프로덕션 빌드를 동일한 검증 단계에서 실행
- GitHub Pages 공식 artifact/deploy 액션 사용
- Pages 배포에 필요한 최소 권한만 부여
- 동시 배포를 직렬화하고 이전 실행을 취소
- `prefers-reduced-motion` 접근성 설정 지원

## 정확성 메모

- EKS IAM 인증과 Kubernetes RBAC 인가는 서로 다른 경계입니다. EKS access entries/access policies 및 Kubernetes RBAC를 함께 설계합니다.
- JWT는 서명된 클레임 전달 수단이며, 애플리케이션의 인가 정책을 대신하지 않습니다.
- Supabase의 anon key는 공개용 식별자입니다. 데이터 접근은 RLS 정책으로 제한하고 service role key는 클라이언트에 노출하지 않습니다.
- AWS Load Balancer Controller의 Helm chart 버전, IAM 정책, annotation 지원 여부는 배포 시점의 공식 문서에 맞춰 검증하고 버전을 고정하세요.
