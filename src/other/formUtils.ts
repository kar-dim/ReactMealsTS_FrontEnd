// "required" is happy with just spaces. This pattern is not
export const notBlank = { required: true, pattern: '.*\\S.*', title: 'This field cannot be blank' };

export const getText = (formData: FormData, field: string): string => String(formData.get(field) ?? '').trim();

// Gives back only the base64 part, without the "data:image/png;base64," in front
export const readAsBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
        reader.onerror = () => reject(reader.error ?? new Error('Could not read the file'));
        reader.readAsDataURL(file);
    });
