import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppDbType, DbContextType } from "@db/index";
import { UnitOfWork } from "@db/repositories/unitOfWork";
import { createTestDb, TestSqlite } from "@db/testing/testDb";
import { SeedService } from "../seedService";

// jest.mock factories are hoisted above imports, so the mock has to be required inline
jest.mock("@react-native-async-storage/async-storage", () =>
    // eslint-disable-next-line global-require, @typescript-eslint/no-require-imports
    require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const FLAG = "app:seeded:v2";
const OLD_FLAG = "app:seeded:v1";
const DEFAULT_COUNT = 10;

describe("SeedService", () => {
    let sqlite: TestSqlite;
    let unitOfWork: UnitOfWork;
    let seedService: SeedService;

    beforeEach(async () => {
        await AsyncStorage.clear();
        const testDb = await createTestDb();
        sqlite = testDb.sqlite;
        const db = testDb.db as AppDbType;
        unitOfWork = new UnitOfWork(db);
        const dbContext: DbContextType = { db, unitOfWork };
        seedService = new SeedService(dbContext);
    });

    afterEach(() => sqlite.close());

    const getNames = async () => (await unitOfWork.symptomRepository.getAll()).map((s) => s.name);

    it("adds the default symptoms on the first start", async () => {
        await seedService.run();

        const names = await getNames();
        expect(names).toHaveLength(DEFAULT_COUNT);
        expect(names).toContain("Headache");
        expect(await AsyncStorage.getItem(FLAG)).toBe("1");
    });

    it("rejects without setting the flag when seeding fails, so that a retry fills the list", async () => {
        sqlite.exec("CREATE TRIGGER fail BEFORE INSERT ON symptoms BEGIN SELECT RAISE(ABORT, 'disk is full'); END");

        await expect(seedService.run()).rejects.toThrow();
        expect(await AsyncStorage.getItem(FLAG)).toBeNull();

        sqlite.exec("DROP TRIGGER fail");
        await seedService.run();

        expect(await getNames()).toHaveLength(DEFAULT_COUNT);
        expect(await AsyncStorage.getItem(FLAG)).toBe("1");
    });

    it("doesn't duplicate the symptoms when only saving the flag failed", async () => {
        jest.mocked(AsyncStorage.setItem).mockRejectedValueOnce(new Error("storage is full"));

        await expect(seedService.run()).rejects.toThrow("storage is full");
        await seedService.run();

        expect(await getNames()).toHaveLength(DEFAULT_COUNT);
    });

    it("doesn't bring back symptoms the user deleted", async () => {
        await seedService.run();
        sqlite.exec("DELETE FROM symptoms");

        await seedService.run();

        expect(await getNames()).toEqual([]);
    });

    describe("after an older version set the v1 flag", () => {
        beforeEach(() => AsyncStorage.setItem(OLD_FLAG, "1"));

        it("fills a list that a failed seed left empty", async () => {
            await seedService.run();

            expect(await getNames()).toHaveLength(DEFAULT_COUNT);
        });

        it("doesn't change a list that has symptoms", async () => {
            await unitOfWork.symptomRepository.create({ id: "s1", name: "My symptom" });

            await seedService.run();

            expect(await getNames()).toEqual(["My symptom"]);
        });
    });
});
