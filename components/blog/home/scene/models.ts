/**
 * Bố cục cảnh 3D của trang chủ. Hình của từng công cụ do scripts/brush-art.py
 * sinh ra trong ../brush: SVG tĩnh cho lần vẽ đầu và models.json cho three.js.
 */
export type Tool =
  | "git"
  | "docker"
  | "sonarqube"
  | "argocd"
  | "kubernetes"
  | "grafana"
  | "ansible"
  | "devops";

export const TOOL_LABEL: Record<Tool, string> = {
  git: "Git",
  docker: "Docker",
  sonarqube: "SonarQube",
  argocd: "Argo CD",
  kubernetes: "Kubernetes",
  grafana: "Grafana",
  ansible: "Ansible",
  devops: "DevOps",
};

export interface Frame {
  /** Kích thước khung nhìn theo đơn vị thế giới, bằng viewBox của SVG. */
  w: number;
  h: number;
  /** Độ lệch tâm khung nhìn theo trục dọc màn hình. */
  cy: number;
}

// Góc nhìn và bố cục phải khớp với scripts/brush-art.py
export const AZIMUTH = Math.PI / 4;
export const ELEVATION = Math.PI / 6;
export const PIPELINE_FRAME: Frame = { w: 15.4, h: 9.2, cy: 0.9 };
export const TOOL_FRAME: Frame = { w: 4.7, h: 3.7, cy: 0.9 };

/**
 * Sáu trạm, khép kín thành một vòng quanh sàn. `topic` là slug của chuyên mục
 * có thật mà trạm dẫn tới.
 */
export const PIPELINE: ReadonlyArray<{
  name: string;
  tool: Tool;
  topic: string;
  at: [x: number, z: number];
}> = [
  { name: "code", tool: "git", topic: "devops", at: [-5.2, 2.9] },
  { name: "build", tool: "docker", topic: "docker", at: [0, 2.9] },
  { name: "test", tool: "sonarqube", topic: "security", at: [5.2, 2.9] },
  { name: "deploy", tool: "argocd", topic: "cicd", at: [5.2, -2.9] },
  { name: "run", tool: "kubernetes", topic: "kubernetes", at: [0, -2.9] },
  { name: "observe", tool: "grafana", topic: "monitoring", at: [-5.2, -2.9] },
];

const TOPIC_TOOLS: Record<string, Tool> = {
  automation: "ansible",
  cicd: "argocd",
  devops: "devops",
  docker: "docker",
  kubernetes: "kubernetes",
  monitoring: "grafana",
  security: "sonarqube",
};

export const topicTool = (slug: string): Tool => TOPIC_TOOLS[slug] ?? "git";
