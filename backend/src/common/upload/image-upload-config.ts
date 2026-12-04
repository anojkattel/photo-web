import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { mkdirSync } from 'fs';
import { imageUploadFilter } from './image-upload.filter.js';

export function imageUploadConfig(folder: string) {
  const uploadPath = join(process.cwd(), 'uploads', folder);

  // Create directory if it doesn't exist
  mkdirSync(uploadPath, { recursive: true });

  return {
    storage: diskStorage({
      destination: uploadPath,
      filename: (req, file, callback) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname).toLowerCase()}`;
        callback(null, `${uniqueName}`);
      },
    }),

    fileFilter: imageUploadFilter,

    limits: {
      fileSize: 1.5 * 1024 * 1024,
      files: 100,
    },
  };
}

export const getImageURL =
  (folderName: string) =>
  (
    uploadedFile: Express.Multer.File[] | undefined,
    currentImageURL: string,
  ): string => {
    if (uploadedFile?.[0]) {
      return `/uploads/${folderName}/${uploadedFile[0].filename}`;
    }

    return currentImageURL;
  };
