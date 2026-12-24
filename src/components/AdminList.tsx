import { ReactNode } from 'react';
import adminStyle from '../styles/AdminMenu.module.scss';
import { List } from '../hooks/useList';
import NothingFoundPic from '../media/sad_food.jpg';
import IconEdit from '../media/icon_edit.png';
import IconDelete from '../media/icon_delete.png';

interface IAdminListProps<T> {
    list: List<T>;
    itemsName: string; // "dishes" or "users"
    renderItem(item: T): ReactNode; // don't forget the key
}

// Shows the list. If there is nothing to show, it tells you why
export const AdminList = <T,>({ list, itemsName, renderItem }: IAdminListProps<T>) => {
    if (list.items.length > 0)
        return <ul className={adminStyle.admin_list}>{list.items.map(renderItem)}</ul>;

    if (list.status === 'loading')
        return <p>Loading {itemsName}...</p>;

    return (
        <div className={adminStyle.main_edit_error}>
            <h1>{list.status === 'error' ? `Could not load the ${itemsName}` : `No ${itemsName} found`}</h1>
            {list.status === 'error' && <button className={adminStyle.custom_button} onClick={() => void list.reload()}>Try again</button>}
            <img src={NothingFoundPic} alt="" />
        </div>
    );
};

interface IItemButtonsProps {
    itemName: string;
    disabled: boolean;
    edit(): void;
    remove(): void;
}

export const ItemButtons = ({ itemName, disabled, edit, remove }: IItemButtonsProps) => (
    <div>
        <button disabled={disabled} onClick={edit} className={adminStyle.edit_btn} aria-label={`Edit ${itemName}`}><img src={IconEdit} alt="" /></button>
        <button disabled={disabled} onClick={remove} className={adminStyle.delete_btn} aria-label={`Delete ${itemName}`}><img src={IconDelete} alt="" /></button>
    </div>
);
