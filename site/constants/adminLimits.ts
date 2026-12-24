export const adminLimits = {
  title: 150,
  summary: 400,
  body: 300_000,
  line: 300,
  paragraph: 2000,
  listItems: 30,
  projectTitle: 60,
  descriptionFrom: 110,
  descriptionTo: 160,
  blocked: 500,
};

export const settingRanges = {
  announcementCount: [0, 20],
  homeNoteCount: [0, 20],
  notesPerPage: [1, 100],
} as const;

export const contactRanges = {
  name: [10, 200],
  email: [30, 254],
  message: [100, 20_000],
  links: [0, 20],
  minimumMs: [0, 60_000],
} as const;
