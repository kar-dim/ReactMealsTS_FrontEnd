import { toastShow } from '../other/ToastUtils';
import { HttpError } from './http';

// When Auth0 gives us one of these, the user has to log in again
const loginRequiredCodes = ['login_required', 'consent_required', 'interaction_required', 'missing_refresh_token', 'invalid_grant'];

export const isLoginRequired = (error: unknown): boolean =>
    error instanceof Error && 'error' in error && loginRequiredCodes.includes(String(error.error));

export const hasStatus = (error: unknown, status: number): error is HttpError =>
    error instanceof HttpError && error.status === status;

// Picks the message for the user. If we don't know what went wrong, we show the fallback
export const describeError = (error: unknown, fallback: string): string => {
    if (isLoginRequired(error) || hasStatus(error, 401))
        return 'Your session has expired. Please log in again.';
    if (hasStatus(error, 403)) // the account was deleted or lost its admin rights
        return 'Your account does not have access any more. Please log out and log in again.';
    if (hasStatus(error, 429))
        return 'Too many requests. Please wait a minute and try again.';
    if (error instanceof Error && error.name === 'TimeoutError')
        return `${fallback}: the server took too long to answer.`;
    return error instanceof HttpError && error.serverMessage ? `${fallback}: ${error.serverMessage}` : `${fallback}.`;
};

export const describeOrderError = (error: unknown): string => {
    if (hasStatus(error, 409)) // this key already has a saved order, but with different dishes
        return 'An earlier version of this cart was already ordered. Please check "My Orders" before you order again.';
    if (isLoginRequired(error) || (error instanceof HttpError && error.status < 500))
        return describeError(error, 'Could not place the order');
    // We got no clear answer. Maybe the order was saved, maybe not
    return 'We could not confirm your order. Press Order again to retry, it will not be placed twice.';
};

export const showError = (error: unknown, fallback: string) => {
    console.error(error);
    toastShow(describeError(error, fallback), 'error');
};
