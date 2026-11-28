/* eslint-disable react/display-name */
import { createContext, useContext, useMemo, useEffect, useRef } from "react";

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

type Constructor<T = unknown, TArgs extends unknown[] = any[]> = new (...args: TArgs) => T;

type Factory<T> = () => T;

interface Disposable {
    dispose?: () => void;
    destroy?: () => void;
}

interface ModuleContextResult<T> {
    /** Stable Context.Provider — use as <Provider value={store}> */
    Provider: React.FC<{ children: React.ReactNode }>;
    /** Memoized store instance */
    store: T;
}

// ──────────────────────────────────────────────
// Context Registry
// ──────────────────────────────────────────────

const registry = new WeakMap<object, React.Context<any>>();

/**
 * Returns a stable React.Context for the given key (constructor or factory).
 * Creates one lazily on first access.
 */
function resolveContext<T>(key: object): React.Context<T | null> {
    let ctx = registry.get(key);

    if (!ctx) {
        ctx = createContext<T | null>(null);
        ctx.displayName = (key as Function).name || "ModuleContext";
        registry.set(key, ctx);
    }

    return ctx;
}

// ──────────────────────────────────────────────
// useModuleContext — create & provide a store
// ──────────────────────────────────────────────

/**
 * Creates a store instance and returns a Provider to scope it
 * to a subtree. The store is instantiated once (memoized).
 *
 * Overload 1 — Constructor with args:
 * ```ts
 * const { Provider, store } = useModuleContext(HealthStatisticStore, analyticsService);
 * ```
 *
 * Overload 2 — Factory function (full control):
 * ```ts
 * const { Provider, store } = useModuleContext(HealthStatisticStore, () =>
 *     new HealthStatisticStore(new AnalyticsService(), { cache: true })
 * );
 * ```
 *
 * On unmount, automatically calls `store.dispose()` or `store.destroy()` if present.
 */

// Overload: constructor + args
export function useModuleContext<T, TArgs extends unknown[]>(
    Store: Constructor<T, TArgs>,
    ...args: TArgs
): ModuleContextResult<T>;

// Overload: constructor + factory
export function useModuleContext<T>(
    Store: Constructor<T>,
    factory: Factory<T>,
): ModuleContextResult<T>;

// Implementation
export function useModuleContext<T>(
    Store: Constructor<T>,
    ...rest: unknown[]
): ModuleContextResult<T> {
    const ctx = resolveContext<T>(Store);
    const argsRef = useRef(rest);

    const store = useMemo(() => {
        const args = argsRef.current;

        // If the first (and only) extra arg is a function — treat as factory
        if (args.length === 1 && typeof args[0] === "function") {
            return (args[0] as Factory<T>)();
        }

        // Otherwise — spread args into constructor
        return new Store(...(args as ConstructorParameters<Constructor<T>>));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [Store]);

    // Auto-dispose on unmount
    useEffect(() => {
        return () => {
            const s = store as unknown as Disposable;
            s.dispose?.();
            s.destroy?.();
        };
    }, [store]);

    // Pre-bound Provider — value is baked in, just use <Provider>...</Provider>
    const Provider = useMemo<React.FC<{ children: React.ReactNode }>>(
        // eslint-disable-next-line react/function-component-definition
        () => ({ children }) => <ctx.Provider value={store} > {children} </ctx.Provider>,
        [ctx, store],
    );

    return { Provider, store };
}

// ──────────────────────────────────────────────
// useModuleStore — consume a store from context
// ──────────────────────────────────────────────

/**
 * Retrieves the store instance from the nearest Provider
 * scoped to the given Store class.
 *
 * ```ts
 * const store = useModuleStore(HealthStatisticStore);
 * ```
 *
 * Throws if no Provider is found above in the tree.
 */
export function useModuleStore<T>(Store: Constructor<T>): T {
    const ctx = resolveContext<T>(Store);
    const store = useContext(ctx);

    if (store === null) {
        throw new Error(
            `[useModuleStore] <${Store.name}> not found in context. ` +
            `Wrap a parent component with the Provider from useModuleContext(${Store.name}).`,
        );
    }

    return store;
}