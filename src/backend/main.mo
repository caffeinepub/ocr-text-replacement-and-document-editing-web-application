import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import List "mo:core/List";
import Migration "migration";

(with migration = Migration.run)
actor {
  include MixinStorage();

  type FileType = {
    #pdf;
    #jpg;
  };

  type File = {
    id : Text;
    blob : Storage.ExternalBlob;
    name : Text;
    fileType : FileType;
  };

  type OcrResult = {
    fileId : Text;
    extractedText : Text;
  };

  type Replacement = {
    originalWord : Text;
    replacementWord : Text;
    previewText : Text;
    finalText : Text;
  };

  type DocumentFormat = {
    #pdf;
    #docx;
  };

  type DocumentVersion = {
    fileId : Text;
    format : DocumentFormat;
    content : Storage.ExternalBlob;
  };

  let files = List.empty<File>();
  let ocrResults = List.empty<OcrResult>();
  let replacements = List.empty<Replacement>();
  let documentVersions = List.empty<DocumentVersion>();

  public shared ({ caller }) func uploadFile(externalBlob : Storage.ExternalBlob, name : Text, fileType : FileType) : async Text {
    let fileId = name;
    let file : File = {
      id = fileId;
      blob = externalBlob;
      name;
      fileType;
    };
    files.add(file);
    fileId;
  };

  public shared ({ caller }) func saveOcrResult(fileId : Text, extractedText : Text) : async () {
    let result : OcrResult = {
      fileId;
      extractedText;
    };
    ocrResults.add(result);
  };

  public shared ({ caller }) func saveReplacement(originalWord : Text, replacementWord : Text, previewText : Text, finalText : Text) : async () {
    let replacement : Replacement = {
      originalWord;
      replacementWord;
      previewText;
      finalText;
    };
    replacements.add(replacement);
  };

  public shared ({ caller }) func saveDocumentVersion(fileId : Text, format : DocumentFormat, content : Storage.ExternalBlob) : async () {
    let version : DocumentVersion = {
      fileId;
      format;
      content;
    };
    documentVersions.add(version);
  };

  public query ({ caller }) func getFiles() : async [File] {
    files.toArray();
  };

  public query ({ caller }) func getOcrResults() : async [OcrResult] {
    ocrResults.toArray();
  };

  public query ({ caller }) func getReplacements() : async [Replacement] {
    replacements.toArray();
  };

  public query ({ caller }) func getDocumentVersions() : async [DocumentVersion] {
    documentVersions.toArray();
  };
};
