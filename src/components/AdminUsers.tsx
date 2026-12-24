import { useState } from 'react';
import { useApi } from '../api/useApi';
import { useAction } from '../hooks/useAction';
import { List } from '../hooks/useList';
import { IUser } from '../interfaces/UserInterface';
import adminStyle from '../styles/AdminMenu.module.scss';
import { AdminList, ItemButtons } from './AdminList';
import ConfirmDialog from './ConfirmDialog';
import EditUserForm from './EditUserForm';
import Modal from './Modal';

const MISSING = '—'; // shown when the user left something empty

// We update the list ourselves here, because Auth0 is a bit slow to show the changes
const AdminUsers = ({ list }: { list: List<IUser> }) => {
    const api = useApi();
    const { isBusy, run } = useAction();
    const [userToEdit, setUserToEdit] = useState<IUser | null>(null);
    const [userToDelete, setUserToDelete] = useState<IUser | null>(null);

    const editUser = async (changed: IUser) => {
        if (await run(() => api.updateUser(changed), 'The user was updated', 'Could not update the user')) {
            list.setItems(users => users.map(user => user.user_id === changed.user_id ? changed : user));
            setUserToEdit(null);
        }
    };

    const deleteUser = async (userId: string) => {
        setUserToDelete(null);
        if (await run(() => api.deleteUser(userId), 'The user was deleted', 'Could not delete the user'))
            list.setItems(users => users.filter(user => user.user_id !== userId));
    };

    return (
        <>
            {userToEdit &&
                <Modal title="Edit user" desiredWidth="32rem" closeModal={() => setUserToEdit(null)}>
                    <EditUserForm user={userToEdit} disabled={isBusy} saveUser={editUser} />
                </Modal>
            }
            {userToDelete &&
                <ConfirmDialog question={`Are you sure you want to delete the user ${getLabel(userToDelete)}?`} confirm={() => void deleteUser(userToDelete.user_id)} cancel={() => setUserToDelete(null)} />
            }
            <AdminList list={list} itemsName="users" renderItem={user => (
                <li key={user.user_id}>
                    <div className={adminStyle.user_text}>
                        <span>{user.email || MISSING}</span>
                        <span>{user.name || MISSING}</span>
                        <span>{user.lastName || MISSING}</span>
                        <span>Location: {user.address || MISSING}</span>
                    </div>
                    <ItemButtons itemName={`user ${getLabel(user)}`} disabled={isBusy} edit={() => setUserToEdit(user)} remove={() => setUserToDelete(user)} />
                </li>
            )} />
        </>
    );
};

const getLabel = (user: IUser): string => user.email || user.name || user.user_id;

export default AdminUsers;
