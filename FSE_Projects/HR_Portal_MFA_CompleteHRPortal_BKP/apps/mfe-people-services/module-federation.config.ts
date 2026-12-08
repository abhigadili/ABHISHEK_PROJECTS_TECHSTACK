import { ModuleFederationConfig } from '@nx/module-federation';

/** One copy of every shared package; version ranges are validated by npm, not at runtime (sub-entry packages report 1.0.0). */
const loose = (_name: string, cfg: any) => ({ ...cfg, strictVersion: false, requiredVersion: false });

const config: ModuleFederationConfig = {
  shared: loose,
  name: 'mfe_people_services',
  exposes: {
    './mount': 'apps/mfe-people-services/src/mount.ts',
  },
};

/**
 * Nx requires a default export of the config to allow correct resolution of the module federation graph.
 **/
export default config;
