import { forwardRef } from 'react'
import { Image as ExpoImage } from 'expo-image'
import { bundledPhoto } from '../../lib/collabPhotos'

// The app's image component. A drop in replacement for react-native's Image, built on expo-image.
//
// Why: react-native's Image decodes a photo at its full size and keeps it in memory. A few large
// photos can use hundreds of MB, and iOS then quietly closes the app. expo-image shrinks each
// picture to the size it is drawn at, keeps a disk cache, and frees pictures that scroll away.
//
// It takes the same props as the old Image, so call sites only change their import.
//
// Screen readers: an image with no accessibilityLabel (or alt) is treated as decoration and skipped,
// so logos and backgrounds do not read out as "image". Give a photo a label to have it read.
const FIT = { cover: 'cover', contain: 'contain', stretch: 'fill', center: 'none', repeat: 'cover' }

const Img = forwardRef(function Img({ resizeMode, source, ...rest }, ref) {
  // Seeded collab posts store a picture as "ubp-asset:<key>"; show the one bundled with the app.
  const src = source && typeof source === 'object' && typeof source.uri === 'string' && source.uri.startsWith('ubp-asset:') ? (bundledPhoto(source.uri) || source) : source
  const hasLabel = rest.accessibilityLabel != null || rest.alt != null || rest.accessible != null
  return <ExpoImage ref={ref} source={src} contentFit={FIT[resizeMode] || 'cover'} accessible={hasLabel ? true : false} {...rest} />
})

export default Img
