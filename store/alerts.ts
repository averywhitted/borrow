import { createStore } from './create';

/** Which notifications I want. Nothing is sent yet: that needs accounts. */
export const alerts = createStore<Record<string, boolean>>({ messages: true, answers: true, due: true, requests: true, extend: true, returned: true, waitlist: true });
