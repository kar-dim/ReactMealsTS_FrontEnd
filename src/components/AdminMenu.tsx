import adminStyle from '../styles/AdminMenu.module.scss';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import { getDishes } from '../api/dishes';
import { useApi } from '../api/useApi';
import { useAction } from '../hooks/useAction';
import { useList } from '../hooks/useList';
import { IDishToSave } from '../interfaces/DishInterfaces';
import AdminDishes from './AdminDishes';
import AdminUsers from './AdminUsers';
import DishForm from './DishForm';

const AdminMenu = () => {
    const api = useApi();
    const { run } = useAction();
    const dishes = useList(getDishes, 'Could not fetch dishes');
    const users = useList(api.getUsers, 'Could not fetch users');

    const addDish = async (dish: IDishToSave): Promise<boolean> => {
        const isAdded = await run(() => api.addDish(dish), 'The dish was added', 'Could not add the dish');
        if (isAdded)
            void dishes.reload();
        return isAdded;
    };

    return (
        <div id={adminStyle.main}>
            <div id={adminStyle.main_content}>
                <Tabs>
                    <TabList>
                        <Tab>Add Dish</Tab>
                        <Tab>Edit Dishes</Tab>
                        <Tab>Edit Users</Tab>
                    </TabList>

                    <TabPanel>
                        <DishForm saveDish={addDish} />
                    </TabPanel>
                    <TabPanel>
                        <AdminDishes list={dishes} />
                    </TabPanel>
                    <TabPanel>
                        <AdminUsers list={users} />
                    </TabPanel>
                </Tabs>
            </div>
        </div>
    );
}
export default AdminMenu;
