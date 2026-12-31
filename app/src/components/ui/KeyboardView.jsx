import { KeyboardAvoidingView } from 'react-native'

/**
 * Keeps the box someone is typing in above the keyboard, on iPhone and Android.
 *
 * Use this and not KeyboardAvoidingView on its own. Newer Android versions draw the app
 * behind the keyboard and no longer shrink the screen for it, so a view with no `behavior`
 * on Android leaves the keyboard sitting on top of the text box. 'padding' works out how
 * much of the view is really covered, so on older phones that do shrink it adds nothing.
 */
export default function KeyboardView({ children, ...props }) {
  return <KeyboardAvoidingView behavior="padding" {...props}>{children}</KeyboardAvoidingView>
}
