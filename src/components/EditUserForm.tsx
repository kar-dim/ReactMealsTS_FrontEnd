import { FormEvent } from 'react';
import { IUser } from '../interfaces/UserInterface';
import { getText, notBlank } from '../other/formUtils';
import adminStyle from '../styles/AdminMenu.module.scss'

interface IEditUserFormProps {
    user: IUser,
    saveUser(user: IUser): void,
    disabled: boolean, // true while we wait for the server
}

const fields = [
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'name', label: 'Name', type: 'text' },
    { name: 'lastName', label: 'Last Name', type: 'text' },
    { name: 'address', label: 'Location', type: 'text' },
] as const;

const EditUserForm = ({ user, saveUser, disabled }: IEditUserFormProps) => {
    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        saveUser({
            user_id: user.user_id,
            email: getText(formData, 'email'),
            name: getText(formData, 'name'),
            lastName: getText(formData, 'lastName'),
            address: getText(formData, 'address'),
        });
    };

    return (
        <form className={`${adminStyle.admin_form} ${adminStyle.edit_user_form}`} onSubmit={submit}>
            {fields.map(({ name, label, type }) => (
                <div key={name} className={adminStyle.edit_user_field}>
                    <label htmlFor={`user_${name}`}>{label}</label>
                    <input {...notBlank} id={`user_${name}`} type={type} maxLength={50} name={name} defaultValue={user[name]} />
                </div>
            ))}
            <button type="submit" disabled={disabled} className={adminStyle.custom_button}>Edit User</button>
        </form>
    );
}

export default EditUserForm;
