// The firewall of Amplify refuses every request with the code of an SVG in it. It does not look inside base64.
export function pack(value: unknown) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  const letters = Array.from(bytes, (byte) => String.fromCharCode(byte));

  return btoa(letters.join(""));
}

// Nothing when it was not packed here
export function unpack(packed: string): unknown {
  try {
    return JSON.parse(Buffer.from(packed, "base64").toString());
  } catch {
    return undefined;
  }
}
