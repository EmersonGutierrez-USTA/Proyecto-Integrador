import { BunPhotoRepository } from "@adapter/photo/filesystem/BunPhotoRepository";
import { randomUUID } from "crypto";

const repo = new BunPhotoRepository();

const file = new File([await Bun.file("public/images/bun.png").arrayBuffer()], "bun.png");
const photoUrl = await repo.savePhoto(file, randomUUID());

console.log("URL de la imagen:", photoUrl.href);
