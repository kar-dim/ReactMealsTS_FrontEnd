import { useCallback, useEffect, useState } from 'react';
import { showError } from '../api/errors';

export type LoadStatus = 'loading' | 'ready' | 'error';

// Loads a list when the component shows up. Call reload() to get it again.
// Careful! "load" must be the same function on every render, or it will never stop loading
export const useList = <T>(load: () => Promise<T[]>, errorMessage: string) => {
    const [items, setItems] = useState<T[]>([]);
    const [status, setStatus] = useState<LoadStatus>('loading');

    const reload = useCallback(async () => {
        setStatus('loading');
        try {
            setItems(await load());
            setStatus('ready');
        } catch (error) {
            setStatus('error');
            showError(error, errorMessage);
        }
    }, [load, errorMessage]);

    useEffect(() => { void reload(); }, [reload]);

    return { items, setItems, status, reload };
};

export type List<T> = ReturnType<typeof useList<T>>;
