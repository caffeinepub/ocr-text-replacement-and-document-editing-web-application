import List "mo:core/List";
import Storage "blob-storage/Storage";

module {
  type File = {
    id : Text;
    blob : Storage.ExternalBlob;
    name : Text;
    fileType : { #pdf; #jpg };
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

  type OldActor = {
    files : List.List<File>;
    ocrResults : List.List<OcrResult>;
    replacements : List.List<Replacement>;
  };

  type DocumentVersion = {
    fileId : Text;
    format : { #pdf; #docx };
    content : Storage.ExternalBlob;
  };

  type NewActor = {
    files : List.List<File>;
    ocrResults : List.List<OcrResult>;
    replacements : List.List<Replacement>;
    documentVersions : List.List<DocumentVersion>;
  };

  public func run(old : OldActor) : NewActor {
    { old with documentVersions = List.empty<DocumentVersion>() };
  };
};
