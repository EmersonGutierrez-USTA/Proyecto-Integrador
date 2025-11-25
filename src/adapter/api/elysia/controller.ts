import { ComputerService, DeviceService, MedicalDeviceService } from "@/core/service"
import Elysia, { t } from "elysia"
import { CRITERIA_QUERY_PARAMS_SCHEMA, CriteriaHelper, CriteriaQueryParams } from "./criteria.helper"
import { COMPUTER_REQUEST_SCHEMA, ComputerRequest, MED_DEVICE_REQUEST_SCHEMA, MedDeviceRequest } from "@/core/dto"
import z from "zod"
import { Computer, FrequentComputer, MedicalDevice,EnteredDevice } from "@/core/domain"

export class Controller {
    constructor(
        private computerService: ComputerService,
        private deviceService: DeviceService,
        private medicalService: MedicalDeviceService
    ) { }
    public routes() {
        return new Elysia({
            prefix: "/api"
        })
            .guard({
                query: CRITERIA_QUERY_PARAMS_SCHEMA
            })
            .post("/computers/checkin", async ({ body }) => this.checkinComputer(body),
                {
                    type: "multipart/form-data",
                    body: COMPUTER_REQUEST_SCHEMA
                }
            )
            .post("/medicaldevices/checkin", async ({ body }) => this.checkinMedicalDevice(body),
                {
                    type: "multipart/form-data",
                    body: MED_DEVICE_REQUEST_SCHEMA
                }
            )
            .post("/computers/frequent/", 
                async ({ body }) => this.registerFrequentComputer(body),
                {
                    type: "multipart/form-data",
                    body: COMPUTER_REQUEST_SCHEMA
                }

            )
            .get("/computers", async ({ query }) => this.getComputers(query))
            .get("/medicaldevices", async ({ query }) => this.getMedicalDevices(query))
            .get("/computers/frequent", async ({ query }) => this.getFrequentComputers(query))
            .get("/devices/entered", async ({ query }) => this.getEnteredDevices(query))
            .guard({
                params: z.object({
                    id: z.uuid()
                })
            })
            .patch(
                "/computers/frequent/checkin/:id",
                ({params:{ id }})=> this.checkinFrequentComputer(id)
            )
            .patch(
                "/devices/checkout/:id",
                ({params:{ id }})=> this.checkoutDevice(id)
            )

    }

    async checkinComputer(request: ComputerRequest):Promise<Computer> {
        return this.computerService.checkinComputer(request)
    }
    async checkinFrequentComputer(id: string): Promise<FrequentComputer> {
        return this.computerService.checkinFrequentComputer(id)
    }

    async checkinMedicalDevice(request: MedDeviceRequest):Promise<MedicalDevice> {
        return this.medicalService.checkinMedicalDevice(request)
    }

    async registerFrequentComputer(request: ComputerRequest) :Promise<FrequentComputer> {
        return this.computerService.registerFrequentComputer(request)
    }

    async getComputers(queryParam: CriteriaQueryParams): Promise<Computer[]> {
        const criteria = CriteriaHelper.parseFromQuery(queryParam)
        return this.computerService.getComputers(criteria)
    }

    async getFrequentComputers(queryParam: CriteriaQueryParams): Promise<FrequentComputer[]> {
        const criteria = CriteriaHelper.parseFromQuery(queryParam)
        return this.computerService.getFrequentComputers(criteria)
    }

    async getEnteredDevices(queryParam: CriteriaQueryParams): Promise<EnteredDevice[]> {
        const criteria = CriteriaHelper.parseFromQuery(queryParam)
        return this.deviceService.getEnteredDevices(criteria)
    }

    async checkoutDevice(id: string) {
        return this.deviceService.checkoutDevice(id)
    }

    async getMedicalDevices(queryParam: CriteriaQueryParams): Promise<MedicalDevice[]> 
    {
        const criteria = CriteriaHelper.parseFromQuery(queryParam)

        return this.medicalService.getMedicalDevices(criteria)


    }
}