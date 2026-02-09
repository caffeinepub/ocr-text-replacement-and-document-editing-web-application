import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Replacement {
    originalWord: string;
    finalText: string;
    replacementWord: string;
    previewText: string;
}
export interface OcrResult {
    extractedText: string;
    fileId: string;
}
export interface File {
    id: string;
    blob: ExternalBlob;
    name: string;
    fileType: FileType;
}
export interface DocumentVersion {
    content: ExternalBlob;
    fileId: string;
    format: DocumentFormat;
}
export enum DocumentFormat {
    pdf = "pdf",
    docx = "docx"
}
export enum FileType {
    jpg = "jpg",
    pdf = "pdf"
}
export interface backendInterface {
    getDocumentVersions(): Promise<Array<DocumentVersion>>;
    getFiles(): Promise<Array<File>>;
    getOcrResults(): Promise<Array<OcrResult>>;
    getReplacements(): Promise<Array<Replacement>>;
    saveDocumentVersion(fileId: string, format: DocumentFormat, content: ExternalBlob): Promise<void>;
    saveOcrResult(fileId: string, extractedText: string): Promise<void>;
    saveReplacement(originalWord: string, replacementWord: string, previewText: string, finalText: string): Promise<void>;
    uploadFile(externalBlob: ExternalBlob, name: string, fileType: FileType): Promise<string>;
}
