import * as schema from "../../schema";
import * as SQLite from "expo-sqlite";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
export type SchemaType = typeof schema;
export type DbClient = ExpoSQLiteDatabase<SchemaType> & {
    $client: SQLite.SQLiteDatabase;
};

/**
 * Inside a transaction use only sync calls (`.run()`, `.all()`, `.get()`): drizzle's expo-sqlite transaction
 * commits as soon as the callback returns, so anything awaited would run outside it.
 */
export type DbTransaction = Parameters<Parameters<DbClient["transaction"]>[0]>[0];
