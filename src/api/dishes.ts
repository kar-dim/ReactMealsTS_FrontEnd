import { IDish } from '../interfaces/DishInterfaces';
import { ApiRoutes } from '../other/PublicSettings';
import { requestBlob, requestJson } from './http';

// Anyone can call these, even without logging in

export const getDishes = (): Promise<IDish[]> => requestJson<IDish[]>(ApiRoutes.GetDishes, { cache: 'no-store' });

// We can't use a plain <img src="..."> because ngrok needs an extra header.
// Every image is downloaded once and then all the components share it
const imageUrls = new Map<string, Promise<string>>();

export const getDishImageUrl = (fileName: string): Promise<string> => {
    const cached = imageUrls.get(fileName);
    if (cached)
        return cached;

    const pending = requestBlob(`${ApiRoutes.DishImages}/${encodeURIComponent(fileName)}`).then(blob => URL.createObjectURL(blob));
    imageUrls.set(fileName, pending);
    pending.catch(() => imageUrls.delete(fileName)); // it failed, forget it and try again next time
    return pending;
};
