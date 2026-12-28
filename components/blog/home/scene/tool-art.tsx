import type { StaticImageData } from "next/image";
import { cn } from "@/lib/utils";
import pipeline from "../brush/pipeline.svg";
import flatAnsible from "../brush/flat-ansible.svg";
import flatArgocd from "../brush/flat-argocd.svg";
import flatDevops from "../brush/flat-devops.svg";
import flatDocker from "../brush/flat-docker.svg";
import flatGit from "../brush/flat-git.svg";
import flatGrafana from "../brush/flat-grafana.svg";
import flatKubernetes from "../brush/flat-kubernetes.svg";
import flatSonarqube from "../brush/flat-sonarqube.svg";
import toolAnsible from "../brush/tool-ansible.svg";
import toolArgocd from "../brush/tool-argocd.svg";
import toolDevops from "../brush/tool-devops.svg";
import toolDocker from "../brush/tool-docker.svg";
import toolGit from "../brush/tool-git.svg";
import toolGrafana from "../brush/tool-grafana.svg";
import toolKubernetes from "../brush/tool-kubernetes.svg";
import toolSonarqube from "../brush/tool-sonarqube.svg";
import type { Tool } from "./models";

const SOLID: Record<Tool, StaticImageData> = {
  ansible: toolAnsible,
  argocd: toolArgocd,
  devops: toolDevops,
  docker: toolDocker,
  git: toolGit,
  grafana: toolGrafana,
  kubernetes: toolKubernetes,
  sonarqube: toolSonarqube,
};

const FLAT: Record<Tool, StaticImageData> = {
  ansible: flatAnsible,
  argocd: flatArgocd,
  devops: flatDevops,
  docker: flatDocker,
  git: flatGit,
  grafana: flatGrafana,
  kubernetes: flatKubernetes,
  sonarqube: flatSonarqube,
};

interface ArtProps {
  image: StaticImageData;
  className?: string;
  eager?: boolean;
}

/** Hình trang trí; tên công cụ luôn có bằng chữ bên cạnh. */
function Art({ image, className, eager = false }: Readonly<ArtProps>) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      alt=""
      width={image.width}
      height={image.height}
      // Ảnh lazy đang bị ẩn (chế độ 3D tắt/bật) thì trình duyệt không tải
      loading={eager ? undefined : "lazy"}
      decoding="async"
      className={cn("block h-auto w-full", className)}
    />
  );
}

export function PipelineArt({ className }: Readonly<{ className?: string }>) {
  return <Art image={pipeline} className={className} eager />;
}

export function ToolArt({
  tool,
  flat = false,
  className,
}: Readonly<{ tool: Tool; flat?: boolean; className?: string }>) {
  return <Art image={(flat ? FLAT : SOLID)[tool]} className={className} />;
}
