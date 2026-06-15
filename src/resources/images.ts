import type { HttpClient } from '../client.js';
import type { UploadableFile } from '../types.js';

export type ImageDirectory = 'ProfilePicture' | 'BannerImage' | 'PostImage';

export class ImagesResource {
  constructor(private readonly http: HttpClient) {}

  async upload(file: UploadableFile, directory: ImageDirectory): Promise<{ url: string }> {
    return this.http.request<{ url: string }>('POST', '/images/upload', {
      body: { file },
      query: { directory },
    });
  }
}
