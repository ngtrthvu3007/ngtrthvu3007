export type Tool = { id: string; label: string; icon?: string };
export type ToolsDisplay = "icon-label" | "label";

// Content points at a tool by id. A tool without an icon shows its label only.
export const tools: Tool[] = [
  { id: "typescript", label: "TypeScript", icon: "/stack/typescript.svg" },
  { id: "react", label: "React", icon: "/stack/react.svg" },
  { id: "vue", label: "Vue", icon: "/stack/vue.svg" },
  { id: "nextjs", label: "Next.js", icon: "/stack/nextjs.svg" },
  { id: "vite", label: "Vite", icon: "/stack/vite.svg" },
  { id: "tailwindcss", label: "Tailwind CSS", icon: "/stack/tailwindcss.svg" },
  { id: "nodejs", label: "Node.js", icon: "/stack/nodejs.svg" },
  { id: "go", label: "Go", icon: "/stack/go.svg" },
  { id: "rust", label: "Rust", icon: "/stack/rust.svg" },
  { id: "python", label: "Python", icon: "/stack/python.svg" },
  { id: "pytorch", label: "PyTorch", icon: "/stack/pytorch.svg" },
  { id: "postgresql", label: "PostgreSQL", icon: "/stack/postgresql.svg" },
  { id: "aws", label: "AWS", icon: "/stack/aws.svg" },
  { id: "docker", label: "Docker", icon: "/stack/docker.svg" },
  { id: "floci", label: "Floci", icon: "/stack/floci.svg" },
  { id: "tauri", label: "Tauri", icon: "/stack/tauri.svg" },
  { id: "claude", label: "Claude", icon: "/stack/claude.svg" },
  { id: "huggingface", label: "Hugging Face", icon: "/stack/huggingface.svg" },
  { id: "ollama", label: "Ollama", icon: "/stack/ollama.svg" },
  { id: "macos", label: "macOS", icon: "/stack/macos.svg" },
  { id: "debianubuntu", label: "Debian/Ubuntu", icon: "/stack/debianubuntu.svg" },
];
