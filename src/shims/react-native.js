// The website shares a few plain files with the app (for example the colour tokens in
// app/src/constants/theme.js). That file reads Platform from react-native, which does not exist in
// the web build. This tiny stand in tells it the platform is web. Used only by the website build,
// through the alias in vite.config.ts. The app is not affected.
export const Platform = { OS: 'web', select: (spec) => (spec && 'web' in spec ? spec.web : spec && spec.default) }
export default { Platform }
