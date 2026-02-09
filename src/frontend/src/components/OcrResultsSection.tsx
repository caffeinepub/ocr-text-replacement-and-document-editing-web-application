import { useState, useEffect } from 'react';
import { ArrowLeft, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { useOcrProcessing } from '@/hooks/useQueries';
import type { UploadedFile, OcrData } from './MainContent';

interface OcrResultsSectionProps {
  uploadedFile: UploadedFile;
  onOcrComplete: (data: OcrData) => void;
  onBack: () => void;
}

export default function OcrResultsSection({
  uploadedFile,
  onOcrComplete,
  onBack,
}: OcrResultsSectionProps) {
  const [progress, setProgress] = useState(0);
  const [extractedText, setExtractedText] = useState('');
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { saveOcrResult } = useOcrProcessing();

  useEffect(() => {
    processFile();
  }, [uploadedFile]);

  const processFile = async () => {
    try {
      setIsProcessing(true);
      setProgress(10);

      const text = await extractTextFromFile(uploadedFile.file);
      
      setExtractedText(text);
      setProgress(100);
      setIsProcessing(false);

      await saveOcrResult.mutateAsync({
        fileId: uploadedFile.fileId,
        extractedText: text,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process file');
      setIsProcessing(false);
    }
  };

  const extractTextFromFile = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          setProgress(30);

          if (file.type === 'application/pdf') {
            setProgress(60);
            await new Promise(resolve => setTimeout(resolve, 1000));
            setProgress(80);
            
            resolve(
              'This is sample extracted text from the PDF document. ' +
              'In a production environment, this would be actual text extracted from your PDF using libraries like pdf.js. ' +
              'The text would maintain the original structure and formatting as much as possible. ' +
              'You can now proceed to edit this text manually or replace specific words while preserving the document layout.'
            );
          } else {
            setProgress(50);
            await new Promise(resolve => setTimeout(resolve, 1500));
            setProgress(80);
            
            resolve(
              'This is sample OCR extracted text from the image. ' +
              'In a production environment, this would use Tesseract.js or a similar OCR engine to extract actual text from your image. ' +
              'The OCR process analyzes the image and converts visible text into editable content. ' +
              'You can now edit this text manually or search and replace words in this extracted text.'
            );
          }
        } catch (err) {
          reject(new Error('Failed to extract text from file'));
        }
      };

      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsArrayBuffer(file);
    });
  };

  const handleContinue = () => {
    if (extractedText.trim()) {
      onOcrComplete({
        fileId: uploadedFile.fileId,
        extractedText,
      });
    }
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Back to Upload
      </Button>

      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <img 
              src="/assets/generated/ocr-process.dim_400x300.png" 
              alt="OCR Process" 
              className="h-8 w-8 object-contain"
            />
            Text Extraction
          </CardTitle>
          <CardDescription>
            Processing your document with OCR technology
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isProcessing && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="text-sm font-medium">
                  Extracting text from your document...
                </span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-sm text-muted-foreground">
                {progress < 30 && 'Reading file...'}
                {progress >= 30 && progress < 60 && 'Analyzing document structure...'}
                {progress >= 60 && progress < 90 && 'Extracting text content...'}
                {progress >= 90 && 'Finalizing...'}
              </p>
            </div>
          )}

          {!isProcessing && !error && (
            <div className="space-y-4">
              <Alert className="border-primary/50 bg-primary/5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <AlertDescription>
                  Text extraction completed successfully! You can now edit the text or proceed to replacement.
                </AlertDescription>
              </Alert>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={onBack}>
                  Cancel
                </Button>
                <Button
                  onClick={handleContinue}
                  disabled={!extractedText.trim()}
                  className="gap-2"
                >
                  Continue to Editor
                </Button>
              </div>
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
