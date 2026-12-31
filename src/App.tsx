import { For, Show, createSignal } from "solid-js";

type Lesson = {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  sections: { heading: string; body: string; points: string[]; code?: string }[];
};

const lessons: Lesson[] = [
  {
    id: "access",
    eyebrow: "01 / IDENTITY & AUTHORIZATION",
    title: "누가, 무엇을, 어디까지 할 수 있을까?",
    summary: "RBAC는 역할에 권한을 묶어 주체에게 할당하는 접근 제어 모델입니다. 토큰은 신원을 전달하고, 정책은 요청을 허용할지 결정합니다.",
    sections: [
      { heading: "RBAC의 기본 구조", body: "사용자(User)에게 역할(Role)을 부여하고, 역할에 권한(Permission)을 연결합니다. 실제 서비스에서는 리소스와 행위까지 구체화해야 합니다.", points: ["Subject: 사용자, 서비스 계정, workload", "Role: admin, editor, viewer 같은 직무 역할", "Permission: resource + action (예: report:read)", "Role binding: 주체와 역할을 연결하는 할당"] },
      { heading: "인증(Authentication)과 인가(Authorization)", body: "인증은 주체가 누구인지 확인하는 과정이고, 인가는 인증된 주체가 특정 작업을 할 수 있는지 판단하는 과정입니다. JWT는 보통 인증 결과와 클레임을 전달하지만, JWT 자체가 권한 정책 엔진은 아닙니다.", points: ["401 Unauthorized: 인증 정보가 없거나 유효하지 않음", "403 Forbidden: 인증은 됐지만 권한이 부족함", "최소 권한 원칙: 필요한 리소스와 동작만 허용", "기본 거부: 명시적으로 허용되지 않으면 차단"] },
      { heading: "EKS Kubernetes RBAC", body: "EKS API 접근은 AWS IAM 인증과 Kubernetes RBAC 인가를 함께 이해해야 합니다. IAM principal이 클러스터에 인증된 뒤 Kubernetes Role/ClusterRole과 RoleBinding/ClusterRoleBinding이 API 작업을 제한합니다.", points: ["Role: 하나의 namespace 안에서 권한 정의", "ClusterRole: 클러스터 범위 또는 재사용 가능한 권한 정의", "RoleBinding: namespace에서 사용자·그룹·서비스 계정에 역할 연결", "ClusterRoleBinding: 클러스터 전체 범위로 역할 연결", "EKS access entry/access policy는 IAM principal의 클러스터 접근 경로를 구성하며 Kubernetes RBAC와 구분해서 설계"] , code: ["kubectl auth can-i get pods -n staging\\nkubectl get role,rolebinding -n staging\\nkubectl get clusterrole,clusterrolebinding"].join("\n") },
      { heading: "Spring Security + AOP", body: "Spring Security는 HTTP 요청 필터 체인과 메서드 보안으로 접근을 통제합니다. AOP는 공통 관심사를 횡단 적용하는 기술이며, 인가 자체를 대체하지 않습니다. 보안 검사는 가능하면 프레임워크의 명시적인 보안 경계를 우선 사용합니다.", points: ["SecurityFilterChain: URL·요청 단위 접근 규칙", "@PreAuthorize: 메서드 진입 전 표현식 기반 인가", "@PostAuthorize: 반환 결과를 대상으로 사후 검사", "AOP: 감사 로그, 추적, 정책 보조 검사 등에 활용", "서비스 내부의 중요한 데이터 접근은 URL 규칙만 믿지 말고 메서드 수준에서도 보호"], code: ["@EnableMethodSecurity\\n@PreAuthorize(\\\"hasAuthority('project:read')\\\")\\npublic Project getProject(Long id) { ... }"].join("\n") },
      { heading: "JWT, Supabase, Lambda", body: "JWT는 서명된 클레임을 전달하는 토큰 형식입니다. 서명 검증, issuer/audience/만료 검증, 키 회전, 폐기 전략을 함께 설계해야 합니다. 익명 사용자도 무제한 신뢰 대상은 아닙니다.", points: ["Supabase anon key는 공개 클라이언트 식별용이며 비밀키가 아님", "RLS(Row Level Security) 정책으로 테이블 행 접근을 제한", "Supabase Auth JWT의 role·sub·exp 등을 검증하고 정책과 연결", "Lambda/API Gateway는 JWT authorizer 또는 IAM 인증 등으로 호출자를 검증", "익명 토큰에는 짧은 수명, rate limit, abuse 방지, 최소 권한 적용", "service_role·secret key는 브라우저에 절대 노출하지 않기"] },
      { heading: "접근 제어 설계 체크리스트", body: "인증 수단이 달라도 정책을 리소스와 행위 중심으로 정리하면 일관성을 유지할 수 있습니다.", points: ["누가(subject) 어떤 리소스(resource)에 어떤 동작(action)을 하는가?", "namespace·tenant·owner 경계를 정책에 포함했는가?", "기본 거부와 최소 권한을 적용했는가?", "토큰 만료·폐기·키 회전·감사 로그를 설계했는가?", "익명·자동화 주체에 rate limit과 리소스 제한이 있는가?"] }
    ]
  },
  {
    id: "helm",
    eyebrow: "02 / KUBERNETES DELIVERY",
    title: "Helm으로 EKS 리소스를 일관되게 배포하기",
    summary: "Helm은 Kubernetes 리소스를 템플릿과 값으로 패키징하고, release 단위로 설치·업그레이드·롤백하는 패키지 매니저입니다.",
    sections: [
      { heading: "Helm 핵심 개념", body: "Chart는 배포 패키지, values.yaml은 환경별 입력값, Release는 클러스터에 설치된 Chart 인스턴스입니다. 템플릿은 values를 렌더링해 Kubernetes manifest를 생성합니다.", points: ["Chart.yaml: 이름·버전·의존성 메타데이터", "templates/: Deployment, Service, Ingress 등 템플릿", "values.yaml: 기본 설정값", "helm upgrade --install: 최초 설치와 업데이트를 하나의 명령으로 수행", "helm history / rollback: 배포 이력과 이전 revision 복구"] },
      { heading: "EKS에서 AWS Load Balancer Controller", body: "AWS Load Balancer Controller는 Kubernetes Ingress 또는 Service 리소스를 감시해 AWS ALB/NLB를 프로비저닝하고 관리합니다. Helm은 컨트롤러를 설치·업그레이드하는 데 자주 사용됩니다.", points: ["ALB: 일반적으로 Ingress 리소스와 연동해 HTTP/HTTPS 라우팅", "NLB: 일반적으로 Service type LoadBalancer와 연동해 L4 트래픽 처리", "Controller는 Kubernetes API watch 이벤트를 통해 리소스 상태를 조정", "IRSA 또는 EKS Pod Identity로 컨트롤러 Pod에 최소 권한 IAM 역할 부여", "Subnet discovery 태그, 보안 그룹, 인증서, 리스너 설정 확인"] },
      { heading: "Controller 설치 흐름", body: "클러스터 준비, IAM 권한 연결, Helm repository 등록, CRD 및 Controller 설치 순서로 진행합니다. 실제 chart 버전과 IAM 정책은 사용 중인 AWS Load Balancer Controller 릴리스 문서를 기준으로 고정하세요.", points: ["EKS OIDC provider 또는 Pod Identity 설정", "공식 IAM policy를 검토하고 controller service account에 연결", "Helm repo 추가 후 chart version 명시", "clusterName, region, vpcId 등 환경 값 전달", "설치 후 Deployment와 controller logs, Ingress events 확인"], code: ["helm repo add eks https://aws.github.io/eks-charts\\nhelm repo update\\nhelm upgrade --install aws-load-balancer-controller eks/aws-load-balancer-controller \\\\\\n  -n kube-system --set clusterName=$CLUSTER_NAME \\\\\\n  --set serviceAccount.create=false \\\\\\n  --set serviceAccount.name=aws-load-balancer-controller"].join("\n") },
      { heading: "Ingress로 ALB 구성", body: "IngressClass와 Ingress annotation으로 ALB 동작을 선언합니다. annotation은 controller 버전에 따라 지원 여부가 다르므로 공식 문서에서 확인하고, 환경별 차이는 values 또는 별도 manifest로 관리합니다.", points: ["ingressClassName: alb", "scheme: internet-facing 또는 internal", "target-type: ip 또는 instance", "listen-ports: HTTP/HTTPS listener 구성", "certificate-arn: ACM 인증서 연결", "group.name 사용 시 여러 Ingress가 하나의 ALB를 공유하므로 신뢰 경계와 충돌을 검토"], code: ["apiVersion: networking.k8s.io/v1\\nkind: Ingress\\nmetadata:\\n  name: web\\n  annotations:\\n    alb.ingress.kubernetes.io/scheme: internet-facing\\n    alb.ingress.kubernetes.io/target-type: ip\\nspec:\\n  ingressClassName: alb\\n  rules:\\n    - host: app.example.com\\n      http:\\n        paths:\\n          - path: /\\n            pathType: Prefix\\n            backend:\\n              service:\\n                name: web\\n                port:\\n                  number: 80"].join("\n") },
      { heading: "Helm values와 환경 분리", body: "환경마다 chart를 복제하기보다 공통 chart와 환경별 values 파일을 조합합니다. 민감정보는 values에 평문으로 저장하지 말고 Secrets Manager/External Secrets 등 별도 비밀 관리 체계를 사용합니다.", points: ["values.yaml: 공통 기본값", "values-dev.yaml / values-prod.yaml: 환경별 override", "image.tag와 chart version을 명시적으로 고정", "helm lint와 helm template으로 사전 검증", "helm diff로 변경 사항 확인 후 upgrade", "롤백만으로 DB schema나 외부 AWS 리소스가 자동 복구된다고 가정하지 않기"], code: ["helm lint ./chart\\nhelm template web ./chart -f values-prod.yaml\\nhelm upgrade --install web ./chart -n production \\\\\\n  -f values-prod.yaml --atomic --wait --timeout 5m"].join("\n") },
      { heading: "운영 점검과 트러블슈팅", body: "Helm 성공은 애플리케이션이 정상 서비스 중이라는 보장이 아닙니다. Kubernetes 상태, Controller 이벤트, AWS 리소스 상태를 함께 확인해야 합니다.", points: ["helm status web -n production", "kubectl get ingress,svc,pods -n production", "kubectl describe ingress web -n production", "kubectl logs -n kube-system deploy/aws-load-balancer-controller", "TargetGroup health, subnet tags, IAM 권한, SG 규칙 확인", "배포 전후 smoke test와 관측 지표 확인"] }
    ]
  }
];

const navItems = [{ id: "access", label: "RBAC & Security", number: "01" }, { id: "helm", label: "EKS & Helm", number: "02" }];

function App() {
  const [active, setActive] = createSignal("access");
  const [opened, setOpened] = createSignal(0);
  const [query, setQuery] = createSignal("");
  const lesson = () => lessons.find((item) => item.id === active()) ?? lessons[0];
  const filtered = () => lesson().sections.map((section, index) => ({ section, index })).filter(({ section }) => (section.heading + section.body + section.points.join(" ")).toLowerCase().includes(query().toLowerCase()));
  const selectTab = (id: string) => { setActive(id); setOpened(0); setQuery(""); };
  return (
    <div class="app-shell">
      <header class="topbar">
        <a class="brand" href="#top" aria-label="Access and Release Lab home"><span class="brand-mark">A<span>/</span>R</span><span>FIELD NOTES <small>SECURITY · PLATFORM</small></span></a>
        <span class="top-status"><i /> LEARNING TRACK / 2026</span>
      </header>
      <main id="top">
        <section class="hero">
          <div class="hero-copy">
            <p class="eyebrow">CLOUD NATIVE · PRACTICAL KNOWLEDGE</p>
            <h1>Access with intent.<br /><em>Ship with control.</em></h1>
            <p class="hero-lead">접근은 작게 허용하고, 배포는 예측 가능하게.<br />RBAC부터 EKS Helm 운영까지 핵심 개념을 연결합니다.</p>
            <div class="hero-meta"><span>02 MODULES</span><span>·</span><span>SECURITY × DELIVERY</span><span>·</span><span>FIELD GUIDE</span></div>
          </div>
          <div class="hero-art" aria-hidden="true">
            <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="orbit orbit-three"></div>
            <div class="core"><span>POLICY</span><b>↗</b><small>CONTROL PLANE</small></div>
            <span class="orbit-label label-a">IDENTITY</span><span class="orbit-label label-b">RELEASE</span><span class="orbit-label label-c">TRUST</span>
          </div>
        </section>
        <section class="workspace">
          <aside class="sidebar">
            <p class="side-label">CURRICULUM</p>
            <For each={navItems}>{(item) =>
              <button classList={{ "nav-item": true, selected: active() === item.id }} onClick={() => selectTab(item.id)}>
                <span class="nav-number">{item.number}</span><span>{item.label}</span><span class="nav-arrow">↗</span>
              </button>
            }</For>
            <div class="side-note"><span class="note-line"></span><p>THE PRINCIPLE</p><strong>Least privilege.<br />Declarative change.</strong><small>권한은 최소로, 변경은 선언적으로.</small></div>
          </aside>
          <article class="content">
            <div class="content-head">
              <div><p class="eyebrow">{lesson().eyebrow}</p><h2>{lesson().title}</h2><p class="content-summary">{lesson().summary}</p></div>
              <div class="module-index">{active() === "access" ? "01" : "02"}<span> / 02</span></div>
            </div>
            <div class="toolbar"><label class="search-box"><span>⌕</span><input value={query()} onInput={(event) => setQuery(event.currentTarget.value)} placeholder="이 모듈에서 검색..." aria-label="학습 내용 검색" /></label><span class="result-count">{filtered().length} TOPICS</span></div>
            <div class="lesson-list">
              <For each={filtered()}>{({ section, index }) =>
                <section classList={{ "lesson-card": true, expanded: opened() === index }}>
                  <button class="lesson-trigger" onClick={() => setOpened(opened() === index ? -1 : index)} aria-expanded={opened() === index}>
                    <span class="lesson-number">{String(index + 1).padStart(2, "0")}</span><span class="lesson-heading">{section.heading}</span><span class="lesson-toggle">{opened() === index ? "−" : "+"}</span>
                  </button>
                  <Show when={opened() === index}><div class="lesson-body"><p>{section.body}</p><ul><For each={section.points}>{(point) => <li>{point}</li>}</For></ul><Show when={section.code}><pre><code>{section.code}</code></pre></Show></div></Show>
                </section>
              }</For>
              <Show when={filtered().length === 0}><div class="empty-state">검색 결과가 없습니다. 다른 키워드로 찾아보세요.</div></Show>
            </div>
            <div class="next-module"><div><span>KEEP EXPLORING</span><strong>{active() === "access" ? "권한 모델을 이해했다면, 선언적 배포로." : "보안과 배포는 하나의 운영 체계입니다."}</strong></div><button onClick={() => selectTab(active() === "access" ? "helm" : "access")}>{active() === "access" ? "EKS & Helm 보기" : "RBAC & Security 보기"} <b>↗</b></button></div>
          </article>
        </section>
        <footer><span>ACCESS & RELEASE LAB</span><span>BUILT FOR CONTINUOUS LEARNING · SOLIDJS</span></footer>
      </main>
    </div>
  );
}

export default App;
