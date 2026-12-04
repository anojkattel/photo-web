import { BadRequestException } from '@nestjs/common';
import type { Request } from 'express';

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export function imageUploadFilter(
  req: Request,
  file: Express.Multer.File,
  callback: (error: Error | null, acceptFile: boolean) => void,
): void {
  if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    return callback(
      new BadRequestException(
        'Only JPG, PNG, WEBP and GIF images are allowed.',
      ),
      false,
    );
  }

  callback(null, true);
}
