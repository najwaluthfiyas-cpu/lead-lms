// Same order for bootstrap, registry, accounts and the administrative CLI.
// EXCLUSIVE waits for identity binding (SELECT FOR UPDATE) before any lookup.
export const peopleLock = 'LOCK TABLE users, user_roles IN EXCLUSIVE MODE';
