// src/utils/fileCompressor.ts

export interface CompressedFileResult {
  file: File;
  previewUrl: string;
  sizeFormatted: string;
  isCompressed: boolean;
}

export const processAndValidateFile = async (file: File): Promise<CompressedFileResult> => {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB limit
  if (file.size > MAX_SIZE) {
    throw new Error('File size exceeds the 5MB maximum limit.');
  }

  const previewUrl = URL.createObjectURL(file);
  const sizeFormatted = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

  return {
    file,
    previewUrl,
    sizeFormatted,
    isCompressed: file.size > 1024 * 1024,
  };
};