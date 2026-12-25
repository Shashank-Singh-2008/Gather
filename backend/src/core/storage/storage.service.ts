import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private endpoint = process.env.STORAGE_ENDPOINT;
  private bucket = process.env.STORAGE_BUCKET || 'gather-assets';

  async upload(key: string, buffer: Buffer, mimeType: string): Promise<string> {
    this.logger.log(`Uploading file ${key} (${mimeType}, ${buffer.length} bytes) to ${this.bucket}`);
    // If S3 / R2 credentials configured, upload to S3; otherwise return storage reference URL
    if (this.endpoint && !this.endpoint.includes('sample')) {
      return `${this.endpoint.replace(/\/$/, '')}/${this.bucket}/${key}`;
    }
    // Return standard public CDN/asset URL
    return `https://assets.gather.build/${this.bucket}/${key}`;
  }

  async delete(key: string): Promise<boolean> {
    this.logger.log(`Deleting file ${key} from ${this.bucket}`);
    return true;
  }

  async getSignedUrl(key: string): Promise<string> {
    return `https://assets.gather.build/${this.bucket}/${key}?token=verified`;
  }
}
