import { Computer, FrequentComputer, MedicalDevice } from "@/core/domain";
import { DeviceRepository } from "@/core/repository";
import { PostgreSQLDeviceRepository } from ".";

import { beforeEach, describe, expect, it, afterEach } from "bun:test";

describe("PostgreSQL DeviceRepository contract tests", () => {
  let repo: DeviceRepository;

  beforeEach(() => {
    // Crear una nueva instancia del repositorio antes de cada test
    repo = new PostgreSQLDeviceRepository();
  });

  it("registerFrequentComputer should persist and return a frequent computer", async () => {
    const computer: Computer = {
      id: "comp-test-1",
      brand: "Dell",
      model: "XPS",
      owner: { name: "Alice", id: "owner-1" },
      photoURL: new URL("http://example.com/photo.png"),
      updatedAt: new Date(),
      checkinAt: new Date(),
    };

    const frequent: FrequentComputer = {
      device: computer,
      checkinURL: new URL("http://example.com/checkin"),
      checkoutURL: new URL("http://example.com/checkout"),
    };

    const saved = await repo.registerFrequentComputer(frequent);
    expect(saved.device.id).toBe("comp-test-1");

    const results = await repo.getFrequentComputers({});
    expect(results.some(r => r.device.id === "comp-test-1")).toBe(true);
  });

  it("getMedicalDevices should return medical devices filtered by criteria", async () => {
    const device: MedicalDevice = {
      id: "med-test-1",
      brand: "MedTech",
      model: "HeartMonitor",
      owner: { name: "Clinic", id: "c-1" },
      updatedAt: new Date(),
      photoURL: new URL("http://example.com/photo2.png"),
      serial: "7312-1712-0719",
      checkinAt: new Date(),
    };

    await repo.checkinMedicalDevice(device);
    const devices = await repo.getMedicalDevices({});
    expect(devices.find(d => d.id === "med-test-1")).toBeDefined();
  });

  it("getComputers should return computers after check-in", async () => {
    const computer: Computer = {
      id: "comp-test-2",
      brand: "HP",
      model: "Elitebook",
      owner: { name: "Bob", id: "owner-2" },
      photoURL: new URL("http://example.com/photo2.png"),
      updatedAt: new Date(),
      checkinAt: new Date(),
    };

    await repo.checkinComputer(computer);
    const computers = await repo.getComputers({});
    expect(computers.some(c => c.id === "comp-test-2")).toBe(true);
  });

  it("getEnteredDevices should include all device types", async () => {
    const computer: Computer = {
      id: "comp-test-3",
      brand: "Lenovo",
      model: "ThinkPad",
      owner: { name: "Charlie", id: "owner-3" },
      photoURL: new URL("http://example.com/photo3.png"),
      updatedAt: new Date(),
      checkinAt: new Date(),
    };

    await repo.checkinComputer(computer);
    const entered = await repo.getEnteredDevices({});
    expect(entered.some(e => e.id === "comp-test-3")).toBe(true);
  });

  it("checkinComputer should set checkinAt timestamp", async () => {
    const computer: Computer = {
      id: "comp-test-4",
      brand: "Apple",
      model: "MacBook Pro",
      owner: { name: "Dana", id: "owner-4" },
      photoURL: new URL("http://example.com/photo4.png"),
      updatedAt: new Date(),
      checkinAt: new Date(),
    };

    const checkedIn = await repo.checkinComputer(computer);
    expect(checkedIn.checkinAt).toBeInstanceOf(Date);
  });

  it("checkinMedicalDevice should set checkinAt timestamp", async () => {
    const med: MedicalDevice = {
      id: "med-test-2",
      brand: "MedEquip",
      model: "Scanner",
      owner: { name: "Hospital", id: "h-1" },
      updatedAt: new Date(),
      photoURL: new URL("http://example.com/photo2.png"),
      serial: "7312-1712-0720",
      checkinAt: new Date(),
    };

    const checkedIn = await repo.checkinMedicalDevice(med);
    expect(checkedIn.checkinAt).toBeInstanceOf(Date);
  });

  it("checkinFrequentComputer should update checkinAt timestamp", async () => {
    const computer: Computer = {
      id: "comp-test-5",
      brand: "Asus",
      model: "ZenBook",
      owner: { name: "Eve", id: "owner-5" },
      photoURL: new URL("http://example.com/photo5.png"),
      updatedAt: new Date(),
    };

    const frequent: FrequentComputer = {
      device: computer,
      checkinURL: new URL("http://example.com/checkin"),
      checkoutURL: new URL("http://example.com/checkout"),
    };

    await repo.registerFrequentComputer(frequent);
    const checkedIn = await repo.checkinFrequentComputer("comp-test-5", new Date());
    expect(checkedIn.device.checkinAt).toBeInstanceOf(Date);
  });

  it("checkoutDevice should set checkoutAt timestamp", async () => {
    const computer: Computer = {
      id: "comp-test-6",
      brand: "Acer",
      model: "Swift",
      owner: { name: "Frank", id: "owner-6" },
      photoURL: new URL("http://example.com/photo6.png"),
      updatedAt: new Date(),
    };

    await repo.checkinComputer(computer);
    await repo.checkoutDevice("comp-test-6", new Date());

    const computers = await repo.getComputers({});
    const found = computers.find(c => c.id === "comp-test-6");
    expect(found?.checkoutAt).toBeInstanceOf(Date);
  });

  it("isDeviceEntered should return true for entered devices", async () => {
    const computer: Computer = {
      id: "comp-test-7",
      brand: "MSI",
      model: "Gaming",
      owner: { name: "Grace", id: "owner-7" },
      photoURL: new URL("http://example.com/photo7.png"),
      updatedAt: new Date(),
    };

    await repo.checkinComputer(computer);
    const isEntered = await repo.isDeviceEntered("comp-test-7");
    expect(isEntered).toBe(true);

    await repo.checkoutDevice("comp-test-7", new Date());
    const isEnteredAfterCheckout = await repo.isDeviceEntered("comp-test-7");
    expect(isEnteredAfterCheckout).toBe(false);
  });

  it("isFrequentComputerRegistered should return true for registered frequent computers", async () => {
    const computer: Computer = {
      id: "comp-test-8",
      brand: "Samsung",
      model: "Notebook",
      owner: { name: "Henry", id: "owner-8" },
      photoURL: new URL("http://example.com/photo8.png"),
      updatedAt: new Date(),
    };

    const frequent: FrequentComputer = {
      device: computer,
      checkinURL: new URL("http://example.com/checkin"),
      checkoutURL: new URL("http://example.com/checkout"),
    };

    await repo.registerFrequentComputer(frequent);
    const isRegistered = await repo.isFrequentComputerRegistered("comp-test-8");
    expect(isRegistered).toBe(true);

    const isNotRegistered = await repo.isFrequentComputerRegistered("non-existent-id");
    expect(isNotRegistered).toBe(false);
  });

  it("should handle database connection and transactions properly", async () => {
    const computer: Computer = {
      id: "comp-test-db-1",
      brand: "Toshiba",
      model: "Satellite",
      owner: { name: "Database Test", id: "db-test-1" },
      photoURL: new URL("http://example.com/photo-db.png"),
      updatedAt: new Date(),
    };

    await repo.checkinComputer(computer);
    const entered = await repo.isDeviceEntered("comp-test-db-1");
    expect(entered).toBe(true);

    await repo.checkoutDevice("comp-test-db-1", new Date());
    const notEntered = await repo.isDeviceEntered("comp-test-db-1");
    expect(notEntered).toBe(false);
  });
});