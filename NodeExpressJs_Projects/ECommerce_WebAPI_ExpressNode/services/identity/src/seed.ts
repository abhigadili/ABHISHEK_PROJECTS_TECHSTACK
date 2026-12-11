import { Db, sha256, toKafka, uuid, cfg } from '@ecomjs/common';
import { Topics, Evt } from '@ecomjs/contracts';
import { hashPassword } from './security';

const USERS = [
  { userName: 'abhig', email: 'abhig@ecom.local', password: 'Pass@123', first: 'Abhi', last: 'G', roles: ['Admin'] },
  { userName: 'admin', email: 'admin@ecom.local', password: 'Admin@123', first: 'System', last: 'Admin', roles: ['Admin'] },
  { userName: 'manager1', email: 'manager1@ecom.local', password: 'Manager@123', first: 'Mona', last: 'Manager', roles: ['Manager'] },
  { userName: 'alice', email: 'alice@ecom.local', password: 'Alice@123', first: 'Alice', last: 'Customer', roles: ['Customer'] },
  { userName: 'bob', email: 'bob@ecom.local', password: 'Bob@12345', first: 'Bob', last: 'Customer', roles: ['Customer'] },
];
export const SERVICE_CLIENTS = ['gateway', ...['identity', 'customer', 'catalog', 'inventory', 'cart', 'order', 'payment', 'shipping', 'notification', 'review'].map((s) => `svc-${s}`)];

export async function seed(db: Db) {
  for (const r of ['Admin', 'Manager', 'Customer']) await db.raw('INSERT IGNORE INTO ecomjs_roles (name) VALUES (?)', [r]);
  const roles: Record<string, number> = Object.fromEntries((await db('ecomjs_roles').select('id', 'name')).map((r: any) => [r.name, r.id]));
  for (const u of USERS) {
    if (await db('ecomjs_users').where({ user_name: u.userName }).first()) continue;
    const id = uuid();
    await db.transaction(async (trx) => {
      await trx('ecomjs_users').insert({ id, user_name: u.userName, email: u.email, first_name: u.first, last_name: u.last, password_hash: await hashPassword(u.password), email_confirmed: 1 });
      await trx('ecomjs_user_roles').insert(u.roles.map((r) => ({ user_id: id, role_id: roles[r] })));
      await toKafka(trx, Topics.User, id, Evt.UserRegistered, { userId: id, userName: u.userName, email: u.email, firstName: u.first, lastName: u.last, roles: u.roles });
    });
  }
  // OAuth2 / OIDC clients: confidential service clients (client_credentials) + a public SPA client (authorization code + PKCE)
  const secret = sha256(cfg.serviceClientSecret);
  for (const c of SERVICE_CLIENTS) {
    await db.raw('INSERT IGNORE INTO ecomjs_oauth_clients (client_id, name, secret_hash, is_public, grant_types, redirect_uris, post_logout_uris, scopes) VALUES (?,?,?,?,?,?,?,?)',
      [c, `Service client ${c}`, secret, 0, JSON.stringify(['client_credentials']), '[]', '[]', 'api']);
  }
  await db.raw('INSERT IGNORE INTO ecomjs_oauth_clients (client_id, name, secret_hash, is_public, grant_types, redirect_uris, post_logout_uris, scopes) VALUES (?,?,?,?,?,?,?,?)',
    ['ecom-spa', 'E-Commerce SPA (public, PKCE)', null, 1, JSON.stringify(['authorization_code', 'refresh_token']),
      JSON.stringify(['http://localhost:27000/auth/callback', 'http://localhost:5173/callback', 'http://localhost:4200/callback', 'http://localhost:23080/oauth-demo/callback']),
      JSON.stringify(['http://localhost:27000/', 'http://localhost:5173/']), 'openid profile email roles offline_access api']);
}
