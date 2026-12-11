import { ModuleFederationConfig } from '@nx/module-federation';
const loose = (_name: string, cfg: any) => ({ ...cfg, strictVersion: false, requiredVersion: false });
const config: ModuleFederationConfig = { shared: loose, name: 'mfe_admin', exposes: { './mount': 'apps/mfe-admin/src/mount.ts' } };
export default config;
