const getRequiredEnv = (key: string): string => {
    const value = import.meta.env[key];
    if (!value || typeof value !== 'string' || value.trim() === '') {
        throw new Error(`[Configuration Error] Missing required environment variable: "${key}". You must configure it in your .env file.`);
    }
    return value.trim();
};

export const Settings = {
    auth0_domain: getRequiredEnv('VITE_AUTH0_DOMAIN'),
    auth0_clientId: getRequiredEnv('VITE_AUTH0_CLIENT_ID'),
    auth0_audience: getRequiredEnv('VITE_AUTH0_AUDIENCE'),
    frontend_url: getRequiredEnv('VITE_FRONTEND_URL'),
    backend_url: getRequiredEnv('VITE_BACKEND_URL'),
};

export const ApiRoutes = {
    GetDishes: "api/Dishes/GetDishes",
    GetUsers: "api/Users/GetUsers",
    Order: "api/Dishes/Order",
    GetUserOrders: "api/Dishes/GetUserOrders",
    AddDish: "api/Dishes/AddDish",
    UpdateDish: "api/Dishes/UpdateDish",
    UpdateUser: "api/Users/UpdateUser",
    DeleteDish: "api/Dishes/DeleteDish",
    DeleteUser: "api/Users/DeleteUser"
};

export const OtherRoutes = {
    dishImages: "dishimages"
};