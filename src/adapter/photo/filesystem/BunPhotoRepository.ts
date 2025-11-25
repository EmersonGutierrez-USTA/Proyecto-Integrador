import { serve } from "bun";
import { join } from "path";
import { writeFile, stat, mkdir, readFile } from "fs/promises";
import type { DevicePhotoRepository } from "@core/repository/photo.repository";
import type { DeviceId } from "@core/domain";

export class BunPhotoRepository implements DevicePhotoRepository {
  private readonly PUBLIC_DIR = "./public/images";
  private readonly PORT = 4000;
  private readonly serverStarted: Promise<void>;
  public server:any;

  constructor() {
    this.serverStarted = this.startServer();
  }

  private async startServer(): Promise<void> {
    try {
      await mkdir(this.PUBLIC_DIR, { recursive: true });

      this.server=serve({
        port: this.PORT,
        async fetch(req: Request): Promise<Response> {
          interface MimeTypes {
            [key: string]: string;
          }

          const url = new URL(req.url);

          if (!url.pathname.startsWith("/images/")) {
            return new Response("Not found", { status: 404 });
          }

          const filePath: string = join("./public/images", url.pathname.replace("/images/", ""));
          const ext: string = filePath.slice(filePath.lastIndexOf(".")).toLowerCase();

          const mimeTypes: MimeTypes = {
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".png": "image/png",
            ".webp": "image/webp",
            ".gif": "image/gif",
            ".svg": "image/svg+xml",
          };

          const mime: string | undefined = mimeTypes[ext];
          if (!mime) return new Response("Unsupported file type", { status: 403 });

          try {
            const fileStat: import("fs").Stats = await stat(filePath);
            if (!fileStat.isFile()) return new Response("Not found", { status: 404 });
            const data: Buffer = await readFile(filePath);
            return new Response(new Uint8Array(data), {
              headers: {
          "Content-Type": mime,
          "Cache-Control": "public, max-age=3600",
              },
            });
          } catch {
            return new Response("Not found", { status: 404 });
          }
        },
      });

      console.log(`✅ Servidor BunPhotoRepository corriendo en http://localhost:${this.PORT}/images/`);
    } catch (err) {
      console.error("❌ Error iniciando servidor de imágenes:", err);
    }
  }

  async savePhoto(file: File, id: DeviceId): Promise<URL> {
    await this.serverStarted;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const filePath = join(this.PUBLIC_DIR, `${id}.jpg`);
    await writeFile(filePath, buffer);

    return new URL(`http://localhost:${this.PORT}/images/${id}.jpg`);
  }
}
