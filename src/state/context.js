import { createContext, useContext } from 'react'

export const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

export const ToastContext = createContext(() => {})
export const useToast = () => useContext(ToastContext)
