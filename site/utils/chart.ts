const roundSteps = [2, 4, 6, 8, 10];

// The end of a scale: a round number whose half is a whole one
export function topOfScale(highest: number) {
  let size = 1;

  while (highest > size * 10) size *= 10;

  const step = roundSteps.find((round) => highest <= round * size) ?? 10;

  return step * size;
}
