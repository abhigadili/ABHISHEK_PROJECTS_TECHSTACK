import { ModuleFederationConfig } from '@nx/module-federation';

/**
 * Remote micro-frontends (host = React shell). Each remote exposes `./mount` (see libs/remote-contract).
 * Remote origins are resolved at build time from NX_REMOTE_HOST (default http://localhost) + the fixed dev/static ports.
 */
const host = process.env['NX_REMOTE_HOST'] || 'http://localhost';
const remote = (name: string, port: number): [string, string] => [name, `${host}:${port}/mf-manifest.json`];

/** One copy of every shared package; version ranges are validated by npm, not at runtime (sub-entry packages report 1.0.0). */
const loose = (_name: string, cfg: any) => ({ ...cfg, strictVersion: false, requiredVersion: false });

const config: ModuleFederationConfig = {
  shared: loose,
  name: 'shell',
  remotes: [
    remote('mfe_self_service', 4201),
    remote('mfe_time_leave', 4202),
    remote('mfe_payroll', 4203),
    remote('mfe_talent', 4204),
    remote('mfe_workforce', 4205),
    remote('mfe_people_services', 4206),
    remote('mfe_analytics', 4207),
    remote('mfe_admin', 4208),
  ],
};

export default config;
