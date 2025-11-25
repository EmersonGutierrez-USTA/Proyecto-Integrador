import { ComputerService, DeviceService, MedicalDeviceService } from "@/core/service"
import { Controller } from "./controller"
import Elysia from "elysia"
import { openapi } from "@elysiajs/openapi"
import staticPlugin from "@elysiajs/static"

export class ElysiaApiAdapter {
    private controller: Controller
    private app: Elysia

    constructor(
        computerService: ComputerService,
        deviceService: DeviceService,
        medicalService: MedicalDeviceService
    ) {
        this.controller = new Controller(
            computerService,
            deviceService,
            medicalService
        )

        this.app = new Elysia()
            .use(staticPlugin({ // 👈 ESTO SIRVE /public
                prefix: "/",        
                assets: "public"    
            }))
            .use(openapi())
            .use(this.controller.routes())
    }

    async run() {
        this.app.listen(4000)
        console.log("🚀 Server running on http://localhost:4000")
    }
}
