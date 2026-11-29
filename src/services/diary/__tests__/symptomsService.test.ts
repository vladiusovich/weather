import SymptomsService from "../symptomsService";

const makeUnitOfWork = (usage: { symptomId: string; count: number }[]) => ({
    symptomRepository: {
        getUsageCounts: jest.fn(async () => usage),
        update: jest.fn(),
        delete: jest.fn(),
    },
});

describe("SymptomsService", () => {
    it("deletes a symptom no note mentions", async () => {
        const uow = makeUnitOfWork([{ symptomId: "used", count: 3 }]);
        const service = new SymptomsService(uow as any);

        await service.delete("unused");

        expect(uow.symptomRepository.delete).toHaveBeenCalledWith("unused");
    });

    it("refuses to delete a symptom used in notes, so the history keeps it", async () => {
        const uow = makeUnitOfWork([{ symptomId: "used", count: 3 }]);
        const service = new SymptomsService(uow as any);

        await expect(service.delete("used")).rejects.toThrow();
        expect(uow.symptomRepository.delete).not.toHaveBeenCalled();
    });

    it("trims a new name", async () => {
        const uow = makeUnitOfWork([]);
        const service = new SymptomsService(uow as any);

        await service.rename("s1", "  Knee pain ");

        expect(uow.symptomRepository.update).toHaveBeenCalledWith("s1", { name: "Knee pain" });
    });

    it("saves visibility", async () => {
        const uow = makeUnitOfWork([]);
        const service = new SymptomsService(uow as any);

        await service.setHidden("s1", true);

        expect(uow.symptomRepository.update).toHaveBeenCalledWith("s1", { isHidden: true });
    });
});
