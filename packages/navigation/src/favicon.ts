// Preserve each original logo; only its browser-sized presentation is shared.
export function framedFavicon(base64:string){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#fff"/><image x="5" y="5" width="54" height="54" preserveAspectRatio="xMidYMid meet" href="data:image/webp;base64,${base64}"/></svg>`;
}
