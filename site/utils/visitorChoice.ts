// What a visitor switched off. A browser that blocks storage throws, also when it only reads: then it is on.
const places = {
  // For good
  effects: () => localStorage,
  // Until the tab is closed
  character: () => sessionStorage,
};

type Part = keyof typeof places;

const keyOf = (part: Part) => `${part}-off`;

export function isSwitchedOff(part: Part) {
  try {
    return places[part]().getItem(keyOf(part)) !== null;
  } catch {
    return false;
  }
}

export function rememberSwitch(part: Part, isOn: boolean) {
  try {
    if (isOn) places[part]().removeItem(keyOf(part));
    else places[part]().setItem(keyOf(part), "1");
  } catch {}
}
