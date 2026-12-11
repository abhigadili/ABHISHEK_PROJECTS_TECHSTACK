import { ModuleFederationConfig } from '@nx/module-federation';

/** Host = React shell. Remotes are served on fixed ports (see tools/serve-dist.mjs); override the host with NX_REMOTE_HOST. */
const host = process.env['NX_REMOTE_HOST'] || 'http://localhost';
const remote = (name: string, port: number): [string, string] => [name, `${host}:${port}/mf-manifest.json`];
const loose = (_name: string, cfg: any) => ({ ...cfg, strictVersion: false, requiredVersion: false });
const config: ModuleFederationConfig = {
  shared: loose,
  name: 'shell',
  remotes: [remote('mfe_storefront', 27001), remote('mfe_account', 27002), remote('mfe_admin', 27003)],
};
export default config;
