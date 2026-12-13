import { createContext } from 'react'

// What the form pieces need from the editor: which issue pictures upload to, and the toast function.
export const EditorCtx = createContext({ issueId: '', flash: () => {} })
