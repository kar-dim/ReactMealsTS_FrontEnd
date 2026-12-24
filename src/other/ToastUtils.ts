import { toast } from 'react-toastify';

export type ToastType = 'error' | 'warning' | 'info' | 'success';

// You can change how the toasts look in App.tsx, in the <ToastContainer>
export const toastShow = (message: string, type: ToastType) => toast(message, { type });
