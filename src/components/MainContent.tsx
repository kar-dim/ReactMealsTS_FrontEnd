import { useState } from 'react';
import MainContentStyles from '../styles/MainContent.module.scss';
import Dish from './Dish';
import { IDish } from '../interfaces/DishInterfaces';
import Modal from './Modal';
import DishExtendedInfo from './DishExtendedInfo';
import ErrorImage from '../media/sad_food.jpg';
import { getDishes } from '../api/dishes';
import { useList } from '../hooks/useList';

// The main page. Gets the dishes and shows them
const MainContent = () => {
    const { items: dishes, status, reload } = useList(getDishes, 'Could not fetch dishes');
    const [selectedDish, setSelectedDish] = useState<IDish | null>(null);

    if (status === 'loading')
        return <div id={MainContentStyles.main_content_initial}>Loading...</div>;

    if (status === 'error')
        return (
            <div className={`${MainContentStyles.main_content} ${MainContentStyles.main_content_error}`}>
                <h1 id={MainContentStyles.main_content_error_h1}>Internal Error. Please try again later.</h1>
                <button className={MainContentStyles.retry_button} onClick={() => void reload()}>Try again</button>
                <img id={MainContentStyles.error_img} src={ErrorImage} alt="Error loading dishes" />
            </div>
        );

    return (
        <>
            {selectedDish && (
                <Modal title={selectedDish.dish_name} closeModal={() => setSelectedDish(null)}>
                    <DishExtendedInfo dish={selectedDish} />
                </Modal>
            )}
            <div className={MainContentStyles.main_content}>
                {dishes.length === 0 && <p>No dishes are available right now.</p>}
                <ul className={MainContentStyles.main_content_ul}>
                    {dishes.map(dish => <Dish key={dish.dishId} dish={dish} showDishInfo={setSelectedDish} />)}
                </ul>
            </div>
        </>
    );
};

export default MainContent;
