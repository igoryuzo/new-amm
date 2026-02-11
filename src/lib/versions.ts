export type UniswapVersion = "v2" | "v3" | "v4";

export interface VersionMeta {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export const VERSION_META: Record<UniswapVersion, VersionMeta> = {
  v2: {
    label: "V2",
    color: "text-brown-600",
    bgColor: "bg-brown-500",
    borderColor: "border-brown-400",
  },
  v3: {
    label: "V3",
    color: "text-accent-blue",
    bgColor: "bg-accent-blue",
    borderColor: "border-accent-blue",
  },
  v4: {
    label: "V4",
    color: "text-purple-500",
    bgColor: "bg-purple-500",
    borderColor: "border-purple-400",
  },
};

export const VERSIONS: UniswapVersion[] = ["v2", "v3", "v4"];
