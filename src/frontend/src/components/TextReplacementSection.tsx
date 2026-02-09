import { useState, useMemo } from 'react';
import { ArrowLeft, Search, Download, Loader2, CheckCircle2, FileText } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTextReplacement, useDocumentVersionSave } from '@/hooks/useQueries';
import { DocumentFormat } from '@/backend';
import { toast } from 'sonner';
import type { UploadedFile, OcrData } from './MainContent';
import RichTextEditor from './RichTextEditor';

interface TextReplacementSectionProps {
  uploadedFile: UploadedFile;
  ocrData: OcrData;
  onBack: () => void;
  onReset: () => void;
}

export default function TextReplacementSection({
  uploadedFile,
  ocrData,
  onBack,
  onReset,
}: TextReplacementSectionProps) {
  const [findWord, setFindWord] = useState('');
  const [replaceWord, setReplaceWord] = useState('');
  const [editedText, setEditedText] = useState(ocrData.extractedText);
  const [hasReplaced, setHasReplaced] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'edit' | 'replace'>('edit');

  const { saveReplacement } = useTextReplacement();
  const { saveDocumentVersion } = useDocumentVersionSave();

  const currentText = useMemo(() => {
    return editedText;
  }, [editedText]);

  const handlePreview = () => {
    if (!findWord.trim()) {
      toast.error('Please enter a word to find');
      return;
    }

    const regex = new RegExp(`\\b${findWord.trim()}\\b`, 'g');
    const matches = currentText.match(regex);
    
    if (!matches || matches.length === 0) {
      toast.error(`Word "${findWord}" not found in the text`);
      return;
    }

    const newText = currentText.replace(regex, replaceWord.trim() || findWord.trim());
    setEditedText(newText);
    setHasReplaced(true);

    toast.success(`Found and replaced ${matches.length} occurrence(s) of "${findWord}"`);
  };

  const handleApply = async () => {
    if (!hasReplaced) {
      toast.error('Please preview the replacement first');
      return;
    }

    try {
      await saveReplacement.mutateAsync({
        originalWord: findWord,
        replacementWord: replaceWord,
        previewText: currentText,
        finalText: editedText,
      });

      toast.success('Replacement applied successfully!');
    } catch (error) {
      toast.error('Failed to save replacement');
    }
  };

  const generateDocx = (text: string): Blob => {
    // Convert text to HTML paragraphs
    const paragraphs = text.split('\n').map(line => 
      `<p>${line || '&nbsp;'}</p>`
    ).join('');

    // Create a simple DOCX-compatible HTML structure
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
        <head>
          <meta charset='utf-8'>
          <title>Document</title>
          <style>
            body { font-family: 'Calibri', sans-serif; font-size: 11pt; line-height: 1.5; }
            p { margin: 0 0 10pt 0; }
          </style>
        </head>
        <body>
          ${paragraphs}
        </body>
      </html>
    `;

    return new Blob([htmlContent], { 
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
    });
  };

  const generatePdf = (text: string): Blob => {
    // Simple text-based PDF generation
    // In production, use jsPDF or pdf-lib for better formatting
    return new Blob([text], { type: 'application/pdf' });
  };

  const handleDownload = async (format: 'pdf' | 'docx') => {
    setIsDownloading(true);

    try {
      let blob: Blob;
      let filename: string;
      let documentFormat: DocumentFormat;

      if (format === 'docx') {
        blob = generateDocx(editedText);
        filename = `modified-${uploadedFile.file.name.replace(/\.[^/.]+$/, '')}.docx`;
        documentFormat = DocumentFormat.docx;
      } else {
        blob = generatePdf(editedText);
        filename = `modified-${uploadedFile.file.name.replace(/\.[^/.]+$/, '')}.pdf`;
        documentFormat = DocumentFormat.pdf;
      }

      // Save to backend
      const arrayBuffer = await blob.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      
      await saveDocumentVersion.mutateAsync({
        fileId: uploadedFile.fileId,
        format: documentFormat,
        content: uint8Array,
      });

      // Download file
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success(`Document downloaded as ${format.toUpperCase()} successfully!`);
    } catch (error) {
      toast.error(`Failed to generate ${format.toUpperCase()}`);
      console.error(error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleReset = () => {
    setFindWord('');
    setReplaceWord('');
    setEditedText(ocrData.extractedText);
    setHasReplaced(false);
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Back to OCR Results
      </Button>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editor and Controls */}
        <div className="space-y-6">
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <img 
                  src="/assets/generated/rich-text-editor.dim_400x250.png" 
                  alt="Editor" 
                  className="h-6 w-6 object-contain"
                />
                Document Editor
              </CardTitle>
              <CardDescription>
                Edit text manually or use find & replace
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'edit' | 'replace')}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="edit">Manual Edit</TabsTrigger>
                  <TabsTrigger value="replace">Find & Replace</TabsTrigger>
                </TabsList>
                
                <TabsContent value="edit" className="space-y-4">
                  <Alert className="bg-muted/50">
                    <AlertDescription className="text-xs">
                      Use the rich text editor below to format and edit your document content.
                    </AlertDescription>
                  </Alert>
                  <RichTextEditor
                    value={editedText}
                    onChange={setEditedText}
                  />
                </TabsContent>
                
                <TabsContent value="replace" className="space-y-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="find-word">Find Word</Label>
                      <Input
                        id="find-word"
                        value={findWord}
                        onChange={(e) => setFindWord(e.target.value)}
                        placeholder="Enter word to find..."
                        className="font-mono"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="replace-word">Replace With</Label>
                      <Input
                        id="replace-word"
                        value={replaceWord}
                        onChange={(e) => setReplaceWord(e.target.value)}
                        placeholder="Enter replacement word..."
                        className="font-mono"
                      />
                    </div>

                    <Alert className="bg-muted/50">
                      <AlertDescription className="text-xs">
                        Only complete word matches will be replaced (case-sensitive). One word replacement per operation.
                      </AlertDescription>
                    </Alert>

                    <div className="space-y-3">
                      <Button
                        onClick={handlePreview}
                        disabled={!findWord.trim()}
                        className="w-full gap-2"
                        variant="outline"
                      >
                        <Search className="h-4 w-4" />
                        Preview & Apply Replacement
                      </Button>

                      {hasReplaced && (
                        <>
                          <Button
                            onClick={handleApply}
                            disabled={saveReplacement.isPending}
                            className="w-full gap-2"
                          >
                            {saveReplacement.isPending ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Saving...
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="h-4 w-4" />
                                Save Replacement
                              </>
                            )}
                          </Button>
                          <Button
                            onClick={handleReset}
                            variant="ghost"
                            className="w-full"
                          >
                            Reset Changes
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Download Document
              </CardTitle>
              <CardDescription>
                Export your edited document in PDF or Word format
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={() => handleDownload('pdf')}
                disabled={isDownloading}
                className="w-full gap-2"
                variant="default"
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <img 
                      src="/assets/generated/pdf-download-transparent.dim_64x64.png" 
                      alt="PDF" 
                      className="h-4 w-4"
                    />
                    Download as PDF
                  </>
                )}
              </Button>

              <Button
                onClick={() => handleDownload('docx')}
                disabled={isDownloading}
                className="w-full gap-2"
                variant="outline"
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <img 
                      src="/assets/generated/word-docx-icon-transparent.dim_64x64.png" 
                      alt="Word" 
                      className="h-4 w-4"
                    />
                    Download as Word (DOCX)
                  </>
                )}
              </Button>

              <Separator />

              <Button
                onClick={onReset}
                variant="outline"
                className="w-full"
              >
                Start Over
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Preview */}
        <Card className="border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Text Preview
            </CardTitle>
            <CardDescription>
              Current document content
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                  {editedText}
                </pre>
              </div>
            </div>
            {hasReplaced && (
              <Alert className="mt-4 border-primary/50 bg-primary/5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <AlertDescription>
                  Changes applied. You can continue editing or download the document.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
