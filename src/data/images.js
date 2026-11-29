// Picks up src/assets/images/<name>.(png|jpg|jpeg|webp). Returns undefined until the file exists.
const files = import.meta.glob('../assets/images/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default' })
export const getImage = name => Object.entries(files).find(([k]) => k.split('/').pop().replace(/\.\w+$/, '') === name)?.[1]
