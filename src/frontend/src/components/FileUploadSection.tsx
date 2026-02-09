import { useState, useCallback } from 'react';
import { Upload, FileText, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { UploadedFile } from './MainContent';

interface FileUploadSectionProps {
  onFileUploaded: (file: UploadedFile) => void;
}

export default function FileUploadSection({ onFileUploaded }: FileUploadSectionProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): boolean => {
    const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg'];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Please upload a PDF or JPG file.');
      return false;
    }

    if (file.size > maxSize) {
      setError('File size exceeds 10MB limit.');
      return false;
    }

    setError(null);
    return true;
  };

  const handleFile = useCallback(
    (file: File) => {
      if (validateFile(file)) {
        const fileId = `${Date.now()}-${file.name}`;
        
        // Create preview for images
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e) => {
            onFileUploaded({
              file,
              fileId,
              preview: e.target?.result as string,
            });
          };
          reader.readAsDataURL(file);
        } else {
          onFileUploaded({ file, fileId });
        }
      }
    },
    [onFileUploaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <img 
            src="/assets/generated/upload-icon-transparent.dim_64x64.png" 
            alt="Upload" 
            className="h-8 w-8"
          />
          Upload Document
        </CardTitle>
        <CardDescription>
          Upload a PDF or JPG file to begin text extraction and replacement
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`relative rounded-lg border-2 border-dashed transition-all ${
            isDragging
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50 hover:bg-accent/50'
          }`}
        >
          <input
            type="file"
            id="file-upload"
            accept=".pdf,.jpg,.jpeg"
            onChange={handleFileInput}
            className="absolute inset-0 z-10 cursor-pointer opacity-0"
          />
          <div className="flex flex-col items-center justify-center gap-4 px-6 py-12">
            <div className="rounded-full bg-primary/10 p-4">
              <Upload className="h-10 w-10 text-primary" />
            </div>
            <div className="text-center">
              <p className="mb-1 text-lg font-semibold">
                Drop your file here or click to browse
              </p>
              <p className="text-sm text-muted-foreground">
                Supports PDF and JPG formats (max 10MB)
              </p>
            </div>
            <Button type="button" variant="outline" size="lg">
              Select File
            </Button>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/30 p-4">
            <FileText className="h-5 w-5 text-primary" />
            <div>
              <h4 className="mb-1 font-semibold">PDF Documents</h4>
              <p className="text-sm text-muted-foreground">
                Upload PDF files for text extraction and editing
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/30 p-4">
            <ImageIcon className="h-5 w-5 text-primary" />
            <div>
              <h4 className="mb-1 font-semibold">JPG Images</h4>
              <p className="text-sm text-muted-foreground">
                Upload JPG images with text for OCR processing
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
