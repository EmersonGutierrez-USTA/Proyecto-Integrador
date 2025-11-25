import Elysia from "elysia";
import { BunPhotoRepository } from "./adapter/photo/filesystem/BunPhotoRepository";
import { InMemoryDeviceRepository } from "./adapter/repository/inmemory";
import { ComputerService, DeviceService, MedicalDeviceService } from "./core/service";
import { ElysiaApiAdapter } from "./adapter/api/elysia";

const deviceRepository = new InMemoryDeviceRepository();
const PhotoRepository = new BunPhotoRepository();


const computerService = new ComputerService(deviceRepository, PhotoRepository,new URL("http://localhost:4000/api"));


const deviceService = new DeviceService(deviceRepository);
const medicalDeviceService = new MedicalDeviceService(deviceRepository,PhotoRepository);


const app = new ElysiaApiAdapter(
    computerService,
    deviceService,
    medicalDeviceService  
)

app.run();