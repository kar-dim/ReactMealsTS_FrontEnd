import { useEffect, useState } from 'react';
import { getDishImageUrl } from '../api/dishes';
import DishLoadingImage from '../media/dish_loading_skeleton.png';
import ErrorImage from '../media/sad_food.jpg';

interface IDishImageProps {
    fileName: string | null; // the dish_url of the dish
    alt: string;
    className: string;
}

// Each image loads on its own. A slow one doesn't hold back the rest
const DishImage = ({ fileName, alt, className }: IDishImageProps) => {
    const [loaded, setLoaded] = useState<{ fileName: string, src: string } | null>(null);

    useEffect(() => {
        if (!fileName)
            return;
        let active = true;
        getDishImageUrl(fileName)
            .catch(() => ErrorImage)
            .then(src => {
                if (active)
                    setLoaded({ fileName, src });
            });
        return () => { active = false; };
    }, [fileName]);

    const getSource = () => {
        if (!fileName)
            return ErrorImage;
        return loaded?.fileName === fileName ? loaded.src : DishLoadingImage;
    };

    return (
        <img
            className={className}
            src={getSource()}
            alt={alt}
            onError={() => { if (fileName && loaded?.src !== ErrorImage) setLoaded({ fileName, src: ErrorImage }); }}
        />
    );
};

export default DishImage;
