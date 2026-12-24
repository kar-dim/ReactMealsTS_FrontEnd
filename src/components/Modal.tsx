import '../styles/Modal.scss';
import { useEffect, useRef, MouseEvent, ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface IModalProps {
    title: string; // for screen readers
    closeModal(): void;
    desiredWidth?: string;
    children: ReactNode;
}

// You can close it with Escape, the X button or a click outside
const Modal = ({ title, closeModal, desiredWidth, children }: IModalProps) => {
    const contentRef = useRef<HTMLDivElement>(null);

    // Keep the keyboard inside the modal. "inert" turns off the page behind it.
    // A <dialog> can do this too, but it hides our toasts
    useEffect(() => {
        const page = document.getElementById('root');
        const previousFocus = document.activeElement;
        if (page)
            page.inert = true;
        contentRef.current?.focus();
        return () => {
            if (page)
                page.inert = false;
            if (previousFocus instanceof HTMLElement)
                previousFocus.focus();
        };
    }, []);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape')
                closeModal();
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [closeModal]);

    const handleClickOutside = (event: MouseEvent) => {
        if (event.target !== event.currentTarget)
            return;
        event.preventDefault(); // stops the browser from stealing the focus we just gave back
        closeModal();
    };

    return createPortal(
        <div className="cart_modal" onMouseDown={handleClickOutside}>
            <div
                className="cart_modal_content"
                ref={contentRef}
                style={{ width: desiredWidth }}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                tabIndex={-1}
            >
                <button
                    type="button"
                    onClick={closeModal}
                    className="cart_modal_close_button"
                    aria-label="Close dialog"
                >
                    ✕
                </button>
                {children}
            </div>
        </div>,
        document.body
    );
};

export default Modal;
