// If one of these is missing the build stops, take a look at vite.config.ts
export const Settings = {
    auth0_domain: import.meta.env.VITE_AUTH0_DOMAIN,
    auth0_clientId: import.meta.env.VITE_AUTH0_CLIENT_ID,
    auth0_audience: import.meta.env.VITE_AUTH0_AUDIENCE,
    frontend_url: import.meta.env.VITE_FRONTEND_URL,
    backend_url: import.meta.env.VITE_BACKEND_URL,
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
    DeleteUser: "api/Users/DeleteUser",
    DishImages: "dishimages"
};
