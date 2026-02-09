import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { File, OcrResult, Replacement, DocumentVersion } from '../backend';
import { ExternalBlob, FileType, DocumentFormat } from '../backend';

export function useFiles() {
  const { actor, isFetching } = useActor();

  return useQuery<File[]>({
    queryKey: ['files'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFiles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useOcrResults() {
  const { actor, isFetching } = useActor();

  return useQuery<OcrResult[]>({
    queryKey: ['ocrResults'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getOcrResults();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useReplacements() {
  const { actor, isFetching } = useActor();

  return useQuery<Replacement[]>({
    queryKey: ['replacements'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getReplacements();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useDocumentVersions() {
  const { actor, isFetching } = useActor();

  return useQuery<DocumentVersion[]>({
    queryKey: ['documentVersions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getDocumentVersions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useFileUpload() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      file,
      name,
      fileType,
    }: {
      file: Uint8Array;
      name: string;
      fileType: FileType;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      const externalBlob = ExternalBlob.fromBytes(new Uint8Array(file.buffer) as Uint8Array<ArrayBuffer>);
      return actor.uploadFile(externalBlob, name, fileType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files'] });
    },
  });
}

export function useOcrProcessing() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  const saveOcrResult = useMutation({
    mutationFn: async ({
      fileId,
      extractedText,
    }: {
      fileId: string;
      extractedText: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.saveOcrResult(fileId, extractedText);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ocrResults'] });
    },
  });

  return { saveOcrResult };
}

export function useTextReplacement() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  const saveReplacement = useMutation({
    mutationFn: async ({
      originalWord,
      replacementWord,
      previewText,
      finalText,
    }: {
      originalWord: string;
      replacementWord: string;
      previewText: string;
      finalText: string;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.saveReplacement(originalWord, replacementWord, previewText, finalText);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['replacements'] });
    },
  });

  return { saveReplacement };
}

export function useDocumentVersionSave() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  const saveDocumentVersion = useMutation({
    mutationFn: async ({
      fileId,
      format,
      content,
    }: {
      fileId: string;
      format: DocumentFormat;
      content: Uint8Array;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      const externalBlob = ExternalBlob.fromBytes(new Uint8Array(content.buffer) as Uint8Array<ArrayBuffer>);
      return actor.saveDocumentVersion(fileId, format, externalBlob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentVersions'] });
    },
  });

  return { saveDocumentVersion };
}
