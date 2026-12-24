import OrderDetailsStyle from '../styles/OrderDetails.module.scss';
import { toastShow } from '../other/ToastUtils';
import { Fragment, useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { ApiRoutes } from '../other/PublicSettings';
import { IDishWithCounter } from '../interfaces/DishInterfaces';
import NoOrdersPic from '../media/sad_food.jpg';
import { Tooltip } from 'react-tooltip';
import { get } from '../other/utils';

interface IOrderDetailsProps {
    closeModal(): void;
}

interface IOrder {
    id: number;
    dishes: Array<IDishWithCounter>;
    totalCost: number;
}

interface IOrders {
    orders: Array<IOrder>;
}

const OrderDetails = ({ closeModal }: IOrderDetailsProps) => {
    const { getAccessTokenSilently } = useAuth0();
    const [isFetchingOrders, setIsFetchingOrders] = useState<boolean>(true);
    const [userOrders, setUserOrders] = useState<IOrders | null>(null);

    useEffect(() => {
        let active = true;

        const getOrders = async () => {
            try {
                const token = await getAccessTokenSilently();
                const ordersRet = await get<IOrders | null>(
                    ApiRoutes.GetUserOrders,
                    token
                );
                if (active) {
                    setUserOrders(ordersRet);
                }
            } catch (error) {
                if (!active) return;
                console.error(error);
                setUserOrders(null);
                toastShow('Could not fetch Orders', 'E');
                closeModal();
            } finally {
                if (active) {
                    setIsFetchingOrders(false);
                }
            }
        };

        void getOrders();

        return () => {
            active = false;
        };
    }, [getAccessTokenSilently, closeModal]);

    if (isFetchingOrders)
        return <div>Loading...</div>;

    //fetched, but 0 orders
    if (userOrders === null || userOrders.orders.length === 0) {
        return (
            <div id={OrderDetailsStyle.no_orders}>
                <h1>You have no orders yet.</h1>
                <img loading="lazy" src={NoOrdersPic} alt="No orders found" />
            </div>
        );
    }

    //fetched orders
    return (
        <div id={OrderDetailsStyle.main_div}>
            <Tooltip id="food-name-tooltip" />
            <ul className={OrderDetailsStyle.order_details_ul}>
                {
                    userOrders.orders.map((order: IOrder) => (
                        <Fragment key={order.id}>
                            <li>
                                <div className={OrderDetailsStyle.order_container_details}>
                                    <h2 id={OrderDetailsStyle.order_id}>Order ID #{order.id}</h2>
                                    <div className={OrderDetailsStyle.order_details}>
                                        <div className={OrderDetailsStyle.order_food_details}>
                                            {
                                                order.dishes.map((dish: IDishWithCounter) => (
                                                    <Fragment key={dish.dishId}>
                                                        <div id={OrderDetailsStyle.order_food_detail}>
                                                            <span data-tooltip-id="food-name-tooltip" data-tooltip-content={dish.dish_description}>{dish.dish_name}</span>
                                                            <div>
                                                                <span id={OrderDetailsStyle.food_value}>$ {dish.price.toFixed(2)}</span>
                                                                <div className={OrderDetailsStyle.food_counter_box}>
                                                                    <span>x {dish.dish_counter}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <br />
                                                    </Fragment>
                                                ))
                                            }
                                        </div>
                                        <div className={OrderDetailsStyle.order_food_details_total}>
                                            <span id={OrderDetailsStyle.order_food_details_total_span}>Total: $ {order.totalCost.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            </li>
                            <hr />
                        </Fragment>
                    ))
                }
            </ul>
        </div>
    );
};

export default OrderDetails;
