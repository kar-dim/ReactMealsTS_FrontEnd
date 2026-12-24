import { useState } from 'react';
import { showError } from '../api/errors';
import { toastShow } from '../other/ToastUtils';

// Runs a request and shows a toast with the result. Returns true if it worked.
// Use isBusy to turn off the buttons while we wait
export const useAction = () => {
    const [isBusy, setIsBusy] = useState<boolean>(false);

    const run = async (action: () => Promise<unknown>, successMessage: string, errorMessage: string): Promise<boolean> => {
        setIsBusy(true);
        try {
            await action();
            toastShow(successMessage, 'success');
            return true;
        } catch (error) {
            showError(error, errorMessage);
            return false;
        } finally {
            setIsBusy(false);
        }
    };

    return { isBusy, run };
};
