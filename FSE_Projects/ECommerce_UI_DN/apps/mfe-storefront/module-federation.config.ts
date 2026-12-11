import { ModuleFederationConfig } from '@nx/module-federation';
const loose = (_name: string, cfg: any) => ({ ...cfg, strictVersion: false, requiredVersion: false });
const config: ModuleFederationConfig = { shared: loose, name: 'mfe_storefront', exposes: { './mount': './src/mount.tsx' } };
export default config;
