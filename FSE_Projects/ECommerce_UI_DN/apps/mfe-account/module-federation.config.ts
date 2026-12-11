import { ModuleFederationConfig } from '@nx/module-federation';
const loose = (_name: string, cfg: any) => ({ ...cfg, strictVersion: false, requiredVersion: false });
const config: ModuleFederationConfig = { shared: loose, name: 'mfe_account', exposes: { './mount': 'apps/mfe-account/src/mount.ts' } };
export default config;
