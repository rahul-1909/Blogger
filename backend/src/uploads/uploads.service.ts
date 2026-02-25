import { Injectable } from '@nestjs/common';
import * as sharp from 'sharp';
import * as path from 'path';
import * as fs from 'fs';
import { randomUUID } from 'crypto';

@Injectable()
export class UploadsService {
  private readonly uploadDir: string;
  private readonly maxWidth = 1200;
  private readonly maxHeight = 1200;
  private readonly quality = 80;

  constructor() {
    this.uploadDir = path.join(process.cwd(), 'uploads');
    this.ensureUploadDir();
  }

  private ensureUploadDir(): void {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async processAndSaveImage(
    file: Express.Multer.File,
  ): Promise<{ url: string; width: number; height: number; size: number }> {
    const filename = `${randomUUID()}.webp`;
    const outputPath = path.join(this.uploadDir, filename);

    // Get original metadata
    const metadata = await (sharp as any)(file.buffer).metadata();
    const origWidth = metadata.width || this.maxWidth;
    const origHeight = metadata.height || this.maxHeight;

    // Calculate resize dimensions — fit within maxWidth x maxHeight
    let width = origWidth;
    let height = origHeight;

    if (width > this.maxWidth || height > this.maxHeight) {
      const ratio = Math.min(this.maxWidth / width, this.maxHeight / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    // Process: resize, convert to WebP, optimize quality
    const processed = await (sharp as any)(file.buffer)
      .resize(width, height, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: this.quality })
      .toBuffer();

    // Write to disk
    fs.writeFileSync(outputPath, processed);

    const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3001}`;

    return {
      url: `${baseUrl}/uploads/${filename}`,
      width,
      height,
      size: processed.length,
    };
  }
}
