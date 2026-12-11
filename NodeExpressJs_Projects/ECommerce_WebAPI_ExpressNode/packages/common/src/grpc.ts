import * as grpc from '@grpc/grpc-js';
import * as loader from '@grpc/proto-loader';
import { INVENTORY_PROTO } from '@ecomjs/contracts';

const def = () => loader.loadSync(INVENTORY_PROTO, { keepCase: true, longs: String, enums: String, defaults: true });
const pkg = () => grpc.loadPackageDefinition(def()) as any;
export interface StockLevel { product_id: string; available: number; reorder_level: number; is_low: boolean }
/** Inventory gRPC server (internal synchronous reads). */
export function startInventoryGrpc(port: number, impl: (ids: string[]) => Promise<StockLevel[]>): Promise<grpc.Server> {
  const server = new grpc.Server();
  server.addService(pkg().ecomjs.inventory.InventoryGrpc.service, {
    CheckAvailability: (call: any, cb: any) => { impl(call.request.product_ids || []).then((levels) => cb(null, { levels })).catch((e) => cb({ code: grpc.status.INTERNAL, message: e.message })); },
  });
  return new Promise((res, rej) => server.bindAsync(`127.0.0.1:${port}`, grpc.ServerCredentials.createInsecure(), (err) => (err ? rej(err) : res(server))));
}
export function inventoryGrpcClient(addr: string) {
  const Client = pkg().ecomjs.inventory.InventoryGrpc; const c = new Client(addr, grpc.credentials.createInsecure());
  return { checkAvailability: (ids: string[]) => new Promise<StockLevel[]>((res, rej) => c.CheckAvailability({ product_ids: ids }, { deadline: Date.now() + 3000 }, (e: Error | null, r: any) => (e ? rej(e) : res(r.levels)))), close: () => c.close() };
}
