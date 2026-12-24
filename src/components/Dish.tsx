import { IDish } from '../interfaces/DishInterfaces';
import { useAuthInfo } from '../contexts/auth-info-context';
import { useCartContext } from '../contexts/cart-context';
import { memo } from 'react';
import DishStyle from '../styles/Dish.module.scss';
import { formatPrice } from '../other/formatPrice';
import DishImage from './DishImage';

interface IDishProps {
    dish: IDish;
    showDishInfo(dish: IDish): void;
}

// One dish of the menu, with an Add button
const Dish = ({ dish, showDishInfo }: IDishProps) => {
    const { isAuthenticated } = useAuthInfo();
    const { addCartItem, isOrdering } = useCartContext();

    return (
        <li>
            <div className={DishStyle.dish_main}>
                <div className={DishStyle.dish_left} onClick={() => showDishInfo(dish)}>
                    <div>
                        {dish.dish_url && <DishImage className={DishStyle.dish_left_img} fileName={dish.dish_url} alt={dish.dish_name} />}
                    </div>
                    <div className={DishStyle.dish_left_text}>
                        <span className={DishStyle.dish_name}>{dish.dish_name}</span><br />
                        <span className={DishStyle.dish_description}>{dish.dish_description}</span><br />
                        <span className={DishStyle.dish_text_price}>{formatPrice(dish.price)}</span>
                    </div>
                </div>
                <div className={DishStyle.dish_right}>
                    {isAuthenticated && (
                        <button
                            onClick={() => addCartItem(dish)}
                            disabled={isOrdering}
                            className={DishStyle.add_button}
                            type="button"
                        >
                            + Add
                        </button>
                    )}
                </div>
            </div>
            <hr />
        </li>
    );
};

export default memo(Dish);
