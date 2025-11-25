import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { eq, asc, desc } from 'drizzle-orm';
import {
  DeviceId,
  Computer,
  MedicalDevice,
  EnteredDevice,
  DeviceCriteria,
  FrequentComputer,
} from "@/core/domain";
import { DeviceRepository } from "@/core/repository";
import { SERVICE_ERRORS } from "@/core/service/error";
import { computers, medicalDevices, frequentComputers, enteredDevices } from "./schema";

export class PostgreSQLDeviceRepository implements DeviceRepository {
  private db: ReturnType<typeof drizzle>;

  constructor() {
    const connectionString = process.env.DATABASE_URL || 
      `postgres://${process.env.DB_USER || 'postgres'}:${process.env.DB_PASSWORD || 'password'}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME || 'devices_db'}`;
    
    const sql = postgres(connectionString);
    this.db = drizzle(sql);
  }

  async getComputers(criteria: DeviceCriteria): Promise<Computer[]> {
    let query = this.db.select().from(computers);
    
    // Aplicar filtrado
    if (criteria.filterBy) {
      const { field, value } = criteria.filterBy;
      if (field === "brand") {
        query = query.where(eq(computers.brand, value)) as any;
      } else if (field === "owner.id") {
        query = query.where(eq(computers.owner, value)) as any;
      }
    }
    
    // Aplicar ordenamiento
    if (criteria.sortBy) {
      const { field, isAscending } = criteria.sortBy;
      if (field === "updatedAt") {
        query = query.orderBy(isAscending ? asc(computers.updatedAt) : desc(computers.updatedAt)) as any;
      }
    }
    
    // Aplicar paginación
    if (criteria.limit !== undefined) {
      query = query.limit(criteria.limit) as any;
    }
    if (criteria.offset !== undefined) {
      query = query.offset(criteria.offset) as any;
    }
    
    const result = await query;
    return result.map(row => this.mapComputerFromRow(row));
  }

  async getMedicalDevices(criteria: DeviceCriteria): Promise<MedicalDevice[]> {
    const result = await this.db.select().from(medicalDevices);
    return result.map(row => this.mapMedicalDeviceFromRow(row));
  }

  async registerFrequentComputer(computer: FrequentComputer): Promise<FrequentComputer> {
    const deviceData = this.mapRowFromComputer(computer.device);
    await this.db.insert(frequentComputers).values(deviceData).onConflictDoUpdate({
      target: frequentComputers.id,
      set: deviceData
    });
    return computer;
  }

  async getFrequentComputers(criteria: DeviceCriteria): Promise<FrequentComputer[]> {
    const result = await this.db.select().from(frequentComputers);
    return result.map(row => this.mapFrequentComputerFromRow(row));
  }

  async getEnteredDevices(criteria: DeviceCriteria): Promise<EnteredDevice[]> {
    const result = await this.db.select().from(enteredDevices);
    return result.map(row => this.mapEnteredDeviceFromRow(row));
  }

  async checkinComputer(computer: Computer): Promise<Computer> {
    const computerData = this.mapRowFromComputer(computer);
    await this.db.insert(computers).values(computerData).onConflictDoUpdate({
      target: computers.id,
      set: computerData
    });

    const enteredDeviceData = this.mapEnteredDeviceFromComputer(computer);
    await this.db.insert(enteredDevices).values(enteredDeviceData).onConflictDoUpdate({
      target: enteredDevices.id,
      set: enteredDeviceData
    });

    return computer;
  }

  async checkinMedicalDevice(device: MedicalDevice): Promise<MedicalDevice> {
    const deviceData = this.mapRowFromMedicalDevice(device);
    await this.db.insert(medicalDevices).values(deviceData).onConflictDoUpdate({
      target: medicalDevices.id,
      set: deviceData
    });

    const enteredDeviceData = this.mapEnteredDeviceFromMedicalDevice(device);
    await this.db.insert(enteredDevices).values(enteredDeviceData).onConflictDoUpdate({
      target: enteredDevices.id,
      set: enteredDeviceData
    });

    return device;
  }

  async checkinFrequentComputer(id: DeviceId, datetime: Date): Promise<FrequentComputer> {
    const result = await this.db.select().from(frequentComputers).where(eq(frequentComputers.id, id));
    
    if (result.length === 0) {
      throw SERVICE_ERRORS.DeviceNotFound;
    }

    const computer = result[0];
    await this.db.update(frequentComputers)
      .set({ checkinAt: datetime })
      .where(eq(frequentComputers.id, id));

    const enteredDeviceData = {
      id: computer.id,
      brand: computer.brand,
      model: computer.model,
      owner: computer.owner,
      updatedAt: new Date(),
      checkinAt: datetime,
      type: "frequent-computer" as const,
    };

    await this.db.insert(enteredDevices).values(enteredDeviceData).onConflictDoUpdate({
      target: enteredDevices.id,
      set: enteredDeviceData
    });

    return this.buildFrequentComputerFromRow({ ...computer, checkinAt: datetime });
  }

  async checkoutDevice(id: DeviceId, datetime: Date): Promise<void> {
    const enteredDevice = await this.db.select().from(enteredDevices).where(eq(enteredDevices.id, id));
    
    if (enteredDevice.length === 0) {
      throw SERVICE_ERRORS.DeviceNotFound;
    }

    const device = enteredDevice[0];
    await this.updateDeviceCheckout(device.type, id, datetime);
    await this.db.delete(enteredDevices).where(eq(enteredDevices.id, id));
  }

  async isDeviceEntered(id: DeviceId): Promise<boolean> {
    const result = await this.db.select().from(enteredDevices).where(eq(enteredDevices.id, id));
    return result.length > 0;
  }

  async isFrequentComputerRegistered(id: DeviceId): Promise<boolean> {
    const result = await this.db.select().from(frequentComputers).where(eq(frequentComputers.id, id));
    return result.length > 0;
  }

  private mapComputerFromRow = (row: any): Computer => ({
    id: row.id,
    brand: row.brand,
    model: row.model,
    owner: { name: row.owner, id: row.owner },
    photoURL: new URL(row.photoURL),
    updatedAt: row.updatedAt,
    checkinAt: row.checkinAt || undefined,
    checkoutAt: row.checkoutAt || undefined,
  });

  private mapMedicalDeviceFromRow = (row: any): MedicalDevice => ({
    id: row.id,
    brand: row.brand,
    model: row.model,
    owner: { name: row.owner, id: row.owner },
    photoURL: new URL(row.photoURL),
    serial: row.serial,
    updatedAt: row.updatedAt,
    checkinAt: row.checkinAt || undefined,
    checkoutAt: row.checkoutAt || undefined,
  });

  private mapFrequentComputerFromRow = (row: any): FrequentComputer => ({
    device: this.mapComputerFromRow(row),
    checkinURL: new URL(`http://localhost:3000/checkin/${row.id}`),
    checkoutURL: new URL(`http://localhost:3000/checkout/${row.id}`),
  });

  private mapEnteredDeviceFromRow = (row: any): EnteredDevice => ({
    id: row.id,
    brand: row.brand,
    model: row.model,
    owner: { name: row.owner, id: row.owner },
    updatedAt: row.updatedAt,
    checkinAt: row.checkinAt,
    type: row.type as "computer" | "medical-device" | "frequent-computer",
  });

  private mapRowFromComputer = (computer: Computer) => ({
    id: computer.id,
    brand: computer.brand,
    model: computer.model,
    owner: computer.owner.name,
    photoURL: computer.photoURL.toString(),
    updatedAt: computer.updatedAt,
    checkinAt: computer.checkinAt || new Date(),
    checkoutAt: computer.checkoutAt || null,
  });

  private mapRowFromMedicalDevice = (device: MedicalDevice) => ({
    id: device.id,
    brand: device.brand,
    model: device.model,
    owner: device.owner.name,
    photoURL: device.photoURL.toString(),
    serial: device.serial,
    updatedAt: device.updatedAt,
    checkinAt: device.checkinAt || new Date(),
    checkoutAt: device.checkoutAt || null,
  });

  private mapEnteredDeviceFromComputer = (computer: Computer) => ({
    id: computer.id,
    brand: computer.brand,
    model: computer.model,
    owner: computer.owner.name,
    updatedAt: new Date(),
    checkinAt: new Date(),
    type: "computer" as const,
  });

  private mapEnteredDeviceFromMedicalDevice = (device: MedicalDevice) => ({
    id: device.id,
    brand: device.brand,
    model: device.model,
    owner: device.owner.name,
    updatedAt: new Date(),
    checkinAt: new Date(),
    type: "medical-device" as const,
  });

  private buildFrequentComputerFromRow = (computer: any): FrequentComputer => ({
    device: {
      id: computer.id,
      brand: computer.brand,
      model: computer.model,
      owner: { name: computer.owner, id: computer.owner },
      photoURL: new URL(computer.photoURL),
      updatedAt: computer.updatedAt,
      checkinAt: computer.checkinAt || undefined,
      checkoutAt: computer.checkoutAt || undefined,
    },
    checkinURL: new URL(`http://localhost:3000/checkin/${computer.id}`),
    checkoutURL: new URL(`http://localhost:3000/checkout/${computer.id}`),
  });

  private async updateDeviceCheckout(deviceType: string, id: DeviceId, datetime: Date): Promise<void> {
    switch (deviceType) {
      case "computer":
        await this.db.update(computers).set({ checkoutAt: datetime }).where(eq(computers.id, id));
        break;
      case "medical-device":
        await this.db.update(medicalDevices).set({ checkoutAt: datetime }).where(eq(medicalDevices.id, id));
        break;
      case "frequent-computer":
        await this.db.update(frequentComputers).set({ checkoutAt: datetime }).where(eq(frequentComputers.id, id));
        break;
    }
  }
}
