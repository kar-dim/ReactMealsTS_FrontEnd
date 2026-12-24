import { Settings } from '../other/PublicSettings';

const DEFAULT_TIMEOUT_MS = 15_000;

export interface RequestOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    body?: unknown;
    headers?: Record<string, string>;
    token?: string;
    timeoutMs?: number;
    cache?: RequestCache;
}

export class HttpError extends Error {
    readonly status: number;
    readonly serverMessage: string | undefined; // the reason our backend gave us, fine to show to the user

    constructor(status: number, serverMessage?: string) {
        super(`Request failed with status ${status}${serverMessage ? `: ${serverMessage}` : ''}`);
        this.name = 'HttpError';
        this.status = status;
        this.serverMessage = serverMessage;
    }
}

// Our backend sends errors as plain text, or as JSON with the reason in "detail".
// We ignore anything else, like the HTML page ngrok shows when it's offline
const readServerMessage = async (response: Response): Promise<string | undefined> => {
    const contentType = response.headers.get('Content-Type') ?? '';
    const body = await response.text();
    if (contentType.includes('text/plain'))
        return body || undefined;
    if (!contentType.includes('json'))
        return undefined;
    try {
        const problem = JSON.parse(body) as { detail?: unknown } | null;
        return typeof problem?.detail === 'string' ? problem.detail : undefined;
    } catch {
        return undefined;
    }
};

const send = async (path: string, { method, body, headers, token, timeoutMs = DEFAULT_TIMEOUT_MS, cache }: RequestOptions = {}): Promise<Response> => {
    const response = await fetch(`${Settings.backend_url}/${path}`, {
        method,
        cache,
        headers: {
            'ngrok-skip-browser-warning': 'true',
            ...(body !== undefined && { 'Content-Type': 'application/json' }),
            ...(token && { Authorization: `Bearer ${token}` }),
            ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok)
        throw new HttpError(response.status, await readServerMessage(response));
    return response;
};

// Some endpoints send nothing back. Then we just return undefined
export const requestJson = async <T>(path: string, options?: RequestOptions): Promise<T> => {
    const body = await (await send(path, options)).text();
    return (body ? JSON.parse(body) : undefined) as T;
};

export const requestBlob = async (path: string): Promise<Blob> => (await send(path)).blob();
