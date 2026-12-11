/**
 * Dependency Injection container (constructor injection + Singleton lifetime).
 * Factories receive the container, so each class asks for its collaborators by name and never imports a concrete implementation.
 */
export class Container {
  #factories = new Map();
  #instances = new Map();
  #resolving = [];
  register(name, factory, { singleton = true } = {}) {
    this.#factories.set(name, { factory, singleton });
    return this;
  }
  resolve(name) {
    if (this.#instances.has(name)) return this.#instances.get(name);
    const entry = this.#factories.get(name);
    if (!entry) throw new Error(`DI: "${name}" is not registered`);
    if (this.#resolving.includes(name))
      throw new Error(
        `DI: circular dependency ${[...this.#resolving, name].join(" -> ")}`,
      );
    this.#resolving.push(name);
    try {
      const inst = entry.factory(this);
      if (entry.singleton) this.#instances.set(name, inst);
      return inst;
    } finally {
      this.#resolving.pop();
    }
  }
  /** Lazy accessor: breaks cycles (a service can ask for a peer at call time instead of construction time). */
  lazy(name) {
    return new Proxy(
      {},
      {
        get: (_t, p) => {
          const target = this.resolve(name);
          const v = target[p];
          return typeof v === "function" ? v.bind(target) : v;
        },
      },
    );
  }
  has(name) {
    return this.#factories.has(name);
  }
  names() {
    return [...this.#factories.keys()];
  }
}
export const container = new Container();
