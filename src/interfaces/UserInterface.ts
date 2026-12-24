export interface IUser {
    user_id: string,
    email: string,
    name: string,
    lastName: string,
    address: string
}

//helper converter functions
export const createUserFromForm = (form: HTMLFormElement, userId: string): IUser => {
    const formData = new FormData(form);
    return {
        user_id: userId,
        name: String(formData.get('name') ?? '').trim(),
        lastName: String(formData.get('lastname') ?? '').trim(),
        email: String(formData.get('email') ?? '').trim(),
        address: String(formData.get('address') ?? '').trim(),
    };
};