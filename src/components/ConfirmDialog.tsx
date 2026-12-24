import adminStyle from '../styles/AdminMenu.module.scss';
import Modal from './Modal';

interface IConfirmDialogProps {
    question: string;
    confirm(): void;
    cancel(): void;
}

const ConfirmDialog = ({ question, confirm, cancel }: IConfirmDialogProps) => (
    <Modal title={question} desiredWidth="fit-content" closeModal={cancel}>
        <div className={adminStyle.confirm_dialog}>
            <h2>{question}</h2>
            <div className={adminStyle.custom_button_container}>
                <button className={adminStyle.custom_button} onClick={confirm}>YES</button>
                <button className={adminStyle.custom_button} onClick={cancel}>NO</button>
            </div>
        </div>
    </Modal>
);

export default ConfirmDialog;
