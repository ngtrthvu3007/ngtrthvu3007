export const widestImage = 2200;
// Below the 4 MB that next.config.ts lets an action receive
export const largestImage = 3.5e6;
export const imageTypes = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };

// Used by the site at fixed addresses, whatever is set in the admin
export const portraitImage = "/img/avatar.webp";
// The same picture, 12px wide: it comes with the page, and is shown blurred until the real one is there
export const portraitPreview =
  "data:image/webp;base64,UklGRmoAAABXRUJQVlA4IF4AAABQAgCdASoMAAwAA4BaJYwCdH8AGLQGEs3qi0AA/uvEfavyUmDlvbI/t4SmGraG1svpJSJsQkxjjeuD5K7snd3FtKIETslpeB2QcBSde2VrSCp2HQcBszemSRKvQAAA";
export const siteIcons = ["/img/apple-touch-icon.png", "/img/favicon-192.png", "/img/favicon-512.png"];
