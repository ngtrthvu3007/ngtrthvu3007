// Away: awake as far as anybody knows, only not on GitHub
export type PresenceState = "active" | "asleep" | "away";
export type Presence = { state: PresenceState; minutes: number };

export type Work = { kind: "commit" | "pull"; repo: string; text: string; url: string };
// Presence is nothing while the admin keeps it to themselves
export type Activity = { presence?: Presence; work: Work[] };
