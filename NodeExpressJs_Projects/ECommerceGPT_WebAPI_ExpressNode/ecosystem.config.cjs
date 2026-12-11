// PM2 process file. `npm run pm2` (or: pm2 start ecosystem.config.cjs --env production).
// cluster mode here is PM2's; leave CLUSTER_WORKERS=0 so the app does not fork a second layer of workers. Socket.IO needs the websocket transport or sticky sessions behind PM2/Nginx.
module.exports = { apps: [{
  name: 'ecommerce-gpt-api', script: 'src/server.js', exec_mode: 'cluster', instances: process.env.PM2_INSTANCES || 'max', node_args: '--enable-source-maps', max_memory_restart: '700M',
  kill_timeout: 12000, listen_timeout: 30000, wait_ready: false, autorestart: true, max_restarts: 10, min_uptime: '20s', exp_backoff_restart_delay: 200,
  env: { NODE_ENV: 'development' }, env_production: { NODE_ENV: 'production', COOKIE_SECURE: 'true', LOG_LEVEL: 'info' },
  out_file: 'logs/pm2-out.log', error_file: 'logs/pm2-error.log', merge_logs: true, time: true,
}] };
