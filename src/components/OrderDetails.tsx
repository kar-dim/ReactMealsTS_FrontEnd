import OrderDetailsStyle from '../styles/OrderDetails.module.scss';
import { Fragment, useCallback, useEffect, useState } from 'react';
import { showError } from '../api/errors';
import { useApi } from '../api/useApi';
import { LoadStatus } from '../hooks/useList';
import { IOrder } from '../interfaces/OrderInterfaces';
import NoOrdersPic from '../media/sad_food.jpg';
import { formatPrice } from '../other/formatPrice';
import { Tooltip } from 'react-tooltip';

// Your orders, the newest ones first. We load a few at a time
const OrderDetails = () => {
    const api = useApi();
    const [orders, setOrders] = useState<IOrder[]>([]);
    const [nextPage, setNextPage] = useState<number | null>(1); // null when there's nothing more to load
    const [status, setStatus] = useState<LoadStatus>('loading');

    const loadPage = useCallback(async (page: number) => {
        setStatus('loading');
        try {
            const result = await api.getUserOrders(page);
            // A new order can push an old one to the next page. Skip the ones we already have
            setOrders(current => page === 1
                ? result.orders
                : [...current, ...result.orders.filter(order => !current.some(({ id }) => id === order.id))]);
            setNextPage(result.hasMore ? page + 1 : null);
            setStatus('ready');
        } catch (error) {
            setStatus('error');
            showError(error, 'Could not fetch orders');
        }
    }, [api]);

    useEffect(() => { void loadPage(1); }, [loadPage]);

    if (orders.length === 0 && status === 'loading')
        return <div>Loading...</div>;

    // fetched, but 0 orders
    if (orders.length === 0 && status === 'ready')
        return (
            <div id={OrderDetailsStyle.no_orders}>
                <h1>You have no orders yet.</h1>
                <img src={NoOrdersPic} alt="No orders found" />
            </div>
        );

    return (
        <div id={OrderDetailsStyle.main_div}>
            <Tooltip id="food-name-tooltip" />
            <ul className={OrderDetailsStyle.order_details_ul}>
                {orders.map(order => (
                    <li key={order.id}>
                        <h2 className={OrderDetailsStyle.order_id}>Order ID #{order.id}</h2>
                        <div className={OrderDetailsStyle.order_details}>
                            <div className={OrderDetailsStyle.order_food_details}>
                                {order.dishes.map(dish => (
                                    <Fragment key={dish.dishId}>
                                        <div className={OrderDetailsStyle.order_food_detail}>
                                            <span data-tooltip-id="food-name-tooltip" data-tooltip-content={dish.dish_description}>{dish.dish_name}</span>
                                            <div>
                                                <span className={OrderDetailsStyle.food_value}>{formatPrice(dish.price)}</span>
                                                <div className={OrderDetailsStyle.food_counter_box}>
                                                    <span>x {dish.dish_counter}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <br />
                                    </Fragment>
                                ))}
                            </div>
                            <div className={OrderDetailsStyle.order_food_details_total}>
                                <span>Total: {formatPrice(order.totalCost)}</span>
                            </div>
                        </div>
                        <hr />
                    </li>
                ))}
            </ul>
            {status === 'error' && <p>Could not load your orders.</p>}
            {nextPage !== null && (
                <button className={OrderDetailsStyle.more_button} disabled={status === 'loading'} onClick={() => void loadPage(nextPage)}>
                    {status === 'error' ? 'Try again' : 'Show older orders'}
                </button>
            )}
        </div>
    );
};

export default OrderDetails;
