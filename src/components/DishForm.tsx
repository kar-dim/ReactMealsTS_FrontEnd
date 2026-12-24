import { ChangeEvent, FormEvent, useState } from 'react';
import { showError } from '../api/errors';
import { IDish, IDishToSave } from '../interfaces/DishInterfaces';
import { getText, notBlank, readAsBase64 } from '../other/formUtils';
import { toastShow } from '../other/ToastUtils';
import adminStyle from '../styles/AdminMenu.module.scss'

// The backend has the same limits
const MAX_IMG_SIZE = 5_000_000;
const IMG_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/bmp'];

interface IDishFormProps {
    dish?: IDish, // leave it out to add a new dish
    saveDish(dish: IDishToSave): Promise<boolean> // true if it was saved
}

const readDish = async (form: HTMLFormElement): Promise<IDishToSave> => {
    const formData = new FormData(form);
    const image = formData.get('imageFile');
    return {
        dish_name: getText(formData, 'dish_name'),
        dish_description: getText(formData, 'dish_description'),
        price: Number(getText(formData, 'dish_price')),
        dish_extended_info: getText(formData, 'dish_extended_info'),
        // if you pick no image, the browser gives us an empty file
        dish_image_base64: image instanceof File && image.size > 0 ? await readAsBase64(image) : null
    };
};

// We remove a bad image from the form right away
const checkImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && (!IMG_TYPES.includes(file.type) || file.size > MAX_IMG_SIZE)) {
        toastShow('The image must be a JPG, PNG, GIF or BMP file, up to 5 MB', 'error');
        event.target.value = '';
    }
};

const DishForm = ({ dish, saveDish }: IDishFormProps) => {
    const [isSaving, setIsSaving] = useState<boolean>(false);

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = event.currentTarget;
        setIsSaving(true);
        try {
            const isSaved = await saveDish(await readDish(form));
            if (isSaved && !dish)
                form.reset();
        } catch (error) {
            showError(error, 'Could not read the image');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form className={`${adminStyle.admin_form} ${adminStyle.dish_form}`} onSubmit={event => void submit(event)}>
            <div className={adminStyle.dish_form_top}>
                <div>
                    <label htmlFor="dish_name">Dish name:</label><span> </span>
                    <input {...notBlank} type="text" id="dish_name" className={adminStyle.dish_name_input} defaultValue={dish?.dish_name} name="dish_name" maxLength={50} />
                </div>
                <div>
                    <label htmlFor="dish_description">Dish Description:</label><span> </span>
                    <input {...notBlank} type="text" id="dish_description" className={adminStyle.dish_description_input} defaultValue={dish?.dish_description} name="dish_description" maxLength={70} />
                </div>
                <div>
                    <label htmlFor="dish_price">Dish Price:</label><span> </span>
                    <input required type="number" id="dish_price" className={adminStyle.dish_price_input} defaultValue={dish?.price ?? 0.01} placeholder="0.00" name="dish_price" min="0.01" max="256" step="0.01" />
                </div>
            </div>

            <div className={adminStyle.dish_form_info}>
                <label htmlFor="dish_extended_info">Dish extended info:</label>
                <textarea rows={10} cols={120} id="dish_extended_info" defaultValue={dish?.dish_extended_info} name="dish_extended_info" maxLength={1800} />
            </div>

            <div className={adminStyle.dish_form_image}>
                <label htmlFor="dish_image">Dish Image:</label>
                <input type="file" required={!dish} id="dish_image" name="imageFile" onChange={checkImage} accept={IMG_TYPES.join(',')} />
            </div>
            <div className={adminStyle.dish_form_submit}>
                <button type="submit" disabled={isSaving} className={adminStyle.custom_button}>{dish ? "Edit Dish" : "Add Dish"}</button>
            </div>
        </form>
    );
}

export default DishForm;
