export function previewName(src: string, width: 128 | 480 | 800 | 1024) {
    const match = /^\/static\/img\/cases\/([\w-]+)\/(cover|gallery-\d+)\.jpg$/.exec(src);

    return match ? `${match[1]}-${match[2]}-${width}` : null;
}
export function previewUrl(src: string, width: 128 | 480 | 800 | 1024) {
    const name = previewName(src, width);

    return name ? `/previews/${name}.webp` : src;
}
