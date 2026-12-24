import '../styles/Modal.scss';
import { useEffect, useRef, ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface IModal {
    showModal: boolean;
    closeModal(): void;
    desiredWidth?: string;
    children: ReactNode;
}

const Modal = ({ showModal, closeModal, desiredWidth, children }: IModal) => {
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!showModal) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
                closeModal();
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closeModal();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [showModal, closeModal]);

    if (!showModal) return null;

    return createPortal(
        <div className="cart_modal cart_show_modal" role="dialog" aria-modal="true">
            <div
                className="cart_modal_content"
                ref={modalRef}
                style={{ ...(desiredWidth && { width: desiredWidth }) }}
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