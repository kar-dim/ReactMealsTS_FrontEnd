import { useState } from 'react';
import { useApi } from '../api/useApi';
import { useAction } from '../hooks/useAction';
import { List } from '../hooks/useList';
import { IDish, IDishToSave } from '../interfaces/DishInterfaces';
import { formatPrice } from '../other/formatPrice';
import adminStyle from '../styles/AdminMenu.module.scss';
import { AdminList, ItemButtons } from './AdminList';
import ConfirmDialog from './ConfirmDialog';
import DishForm from './DishForm';
import DishImage from './DishImage';
import Modal from './Modal';

// We load the menu again after each change, because only the server knows the new image name
const AdminDishes = ({ list }: { list: List<IDish> }) => {
    const api = useApi();
    const { isBusy, run } = useAction();
    const [dishToEdit, setDishToEdit] = useState<IDish | null>(null);
    const [dishToDelete, setDishToDelete] = useState<IDish | null>(null);

    const editDish = async (dishId: number, changes: IDishToSave): Promise<boolean> => {
        const isSaved = await run(() => api.updateDish(dishId, changes), 'The dish was updated', 'Could not update the dish');
        if (isSaved) {
            setDishToEdit(null);
            void list.reload();
        }
        return isSaved;
    };

    const deleteDish = async (dishId: number) => {
        setDishToDelete(null);
        if (await run(() => api.deleteDish(dishId), 'The dish was deleted', 'Could not delete the dish'))
            void list.reload();
    };

    return (
        <>
            {dishToEdit &&
                <Modal title={`Edit ${dishToEdit.dish_name}`} desiredWidth="fit-content" closeModal={() => setDishToEdit(null)}>
                    <DishForm dish={dishToEdit} saveDish={changes => editDish(dishToEdit.dishId, changes)} />
                </Modal>
            }
            {dishToDelete &&
                <ConfirmDialog question={`Are you sure you want to delete ${dishToDelete.dish_name}?`} confirm={() => void deleteDish(dishToDelete.dishId)} cancel={() => setDishToDelete(null)} />
            }
            <AdminList list={list} itemsName="dishes" renderItem={dish => (
                <li key={dish.dishId}>
                    <DishImage className={adminStyle.dish_img} fileName={dish.dish_url} alt={dish.dish_name} />
                    <div className={adminStyle.dish_text}>
                        <span className={adminStyle.dish_text_name}>{dish.dish_name}</span>
                        <span className={adminStyle.dish_text_price}>{formatPrice(dish.price)}</span>
                        <span className={adminStyle.dish_text_description}>{dish.dish_description}</span>
                    </div>
                    <ItemButtons itemName={dish.dish_name} disabled={isBusy} edit={() => setDishToEdit(dish)} remove={() => setDishToDelete(dish)} />
                </li>
            )} />
        </>
    );
};

export default AdminDishes;
