export const noteTags = {
  ai: "AI",
  frontend: "Frontend",
  backend: "Backend",
  "system-design": "System design",
  cloud: "Cloud",
  "design-ux": "Design & UX",
  "work-style": "Work style",
  quality: "Quality",
  security: "Security",
  life: "Life",
};

export type NoteTag = keyof typeof noteTags;

export const isNoteTag = (name: string): name is NoteTag => Object.hasOwn(noteTags, name);
