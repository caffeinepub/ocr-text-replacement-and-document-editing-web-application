import { useState } from 'react';
import FileUploadSection from './FileUploadSection';
import OcrResultsSection from './OcrResultsSection';
import TextReplacementSection from './TextReplacementSection';

export type ProcessingStep = 'upload' | 'ocr' | 'replace' | 'download';

export interface UploadedFile {
  file: File;
  fileId: string;
  preview?: string;
}

export interface OcrData {
  fileId: string;
  extractedText: string;
}

export default function MainContent() {
  const [currentStep, setCurrentStep] = useState<ProcessingStep>('upload');
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [ocrData, setOcrData] = useState<OcrData | null>(null);

  const handleFileUploaded = (file: UploadedFile) => {
    setUploadedFile(file);
    setCurrentStep('ocr');
  };

  const handleOcrComplete = (data: OcrData) => {
    setOcrData(data);
    setCurrentStep('replace');
  };

  const handleReset = () => {
    setUploadedFile(null);
    setOcrData(null);
    setCurrentStep('upload');
  };

  return (
    <main className="flex-1 py-8">
      <div className="container max-w-6xl">
        <div className="mb-8 text-center">
          <h2 className="mb-2 text-3xl font-bold tracking-tight">
            Transform Your Documents
          </h2>
          <p className="text-muted-foreground">
            Upload a PDF or JPG, extract text with OCR, and replace words while preserving formatting
          </p>
        </div>

        <div className="space-y-6">
          {currentStep === 'upload' && (
            <FileUploadSection onFileUploaded={handleFileUploaded} />
          )}

          {currentStep === 'ocr' && uploadedFile && (
            <OcrResultsSection
              uploadedFile={uploadedFile}
              onOcrComplete={handleOcrComplete}
              onBack={handleReset}
            />
          )}

          {currentStep === 'replace' && uploadedFile && ocrData && (
            <TextReplacementSection
              uploadedFile={uploadedFile}
              ocrData={ocrData}
              onBack={() => setCurrentStep('ocr')}
              onReset={handleReset}
            />
          )}
        </div>
      </div>
    </main>
  );
}
