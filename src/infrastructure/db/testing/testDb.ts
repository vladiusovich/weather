import { drizzle } from "drizzle-orm/expo-sqlite";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import * as schema from "../schema";
import migrations from "../weatherSense/migrations";
import { DbClient } from "../repositories/types/dbClient";

/** The part of Node's DatabaseSync used in tests: the project has no Node typings */
export interface TestSqlite {
    exec: (query: string) => void;
    prepare: (query: string) => any;
    close: () => void;
}

/**
 * An in-memory DB with the app's migrations: Node's SQLite behind the part of the expo-sqlite API
 * that drizzle's driver uses, so real SQL and real transactions are tested.
 */
export const createTestDb = async () => {
    const { DatabaseSync } = jest.requireActual("node:sqlite");
    const sqlite: TestSqlite = new DatabaseSync(":memory:");

    const client = {
        prepareSync: (query: string) => ({
            executeSync: (params: any[]) => {
                const statement = sqlite.prepare(query);
                if (statement.columns().length > 0) {
                    const rows = statement.all(...params);
                    return { getAllSync: () => rows, getFirstSync: () => rows[0] ?? null };
                }
                const { changes, lastInsertRowid } = statement.run(...params);
                return { changes, lastInsertRowId: lastInsertRowid };
            },
            executeForRawResultSync: (params: any[]) => {
                const statement = sqlite.prepare(query);
                statement.setReturnArrays(true);
                const rows = statement.all(...params);
                return { getAllSync: () => rows };
            },
        }),
    };

    const db = drizzle(client as any, { schema }) as DbClient;
    await migrate(db, migrations);

    return { db, sqlite };
};
