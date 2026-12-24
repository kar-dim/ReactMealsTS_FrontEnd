import { IDish } from '../interfaces/DishInterfaces';
import style from '../styles/DishExtendedInfo.module.scss'
import DishImage from './DishImage';

const DishExtendedInfo = ({ dish }: { dish: IDish }) => {
    return (
        <div id={style.main_div}>
            <div id={style.header}>
                {dish.dish_url && <DishImage className={style.food_pic} fileName={dish.dish_url} alt={dish.dish_name} />}
                <div id={style.name_and_short_description}>
                    <h1>{dish.dish_name}</h1>
                    <h2>{dish.dish_description}</h2>
                </div>
            </div>
            <div>
                {dish.dish_extended_info}
            </div>
        </div>
    );
};

export default DishExtendedInfo;
