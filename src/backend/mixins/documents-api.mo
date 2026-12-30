/// Public document-generation API for "Behördenpost KI".
///
/// Open to anonymous callers: no sign-in, no approval, no principal check.
/// The method validates input, generates the document text via the
/// inference-backed domain logic, then persists it through the document store
/// passed in by the composition root.
///
/// The store is injected as a function so this mixin does not hard-depend on
/// `lib/document-store.mo`. The composition root must pass `storeInsert` —
/// `(owner, kind, language, title, body, sourceText) -> GeneratedDocument`,
/// which assigns the next id, stamps `createdAt` and persists the record,
/// returning the stored document.
import Common "../types/common";
import Documents "../types/documents";
import DocumentsLib "../lib/documents";
import Principal "mo:core/Principal";
import Result "mo:core/Result";

mixin (
  storeInsert : (
    Principal,
    Documents.DocumentKind,
    Common.Language,
    Text,
    Text,
    Text,
  ) -> Documents.GeneratedDocument,
) {
  /// Generate a document of the requested kind in the requested language from
  /// the caller's description or capture text, store it for the caller, and
  /// return the stored view. Anonymous-callable. One call creates exactly one
  /// document (not idempotent). See `types/documents.mo` for validation rules.
  public shared ({ caller }) func generateDocument(
    request : Documents.GenerateDocumentRequest,
  ) : async Result.Result<Documents.DocumentView, Documents.DocumentError> {
    switch (DocumentsLib.validate(request)) {
      case (#err(e)) { return #err(e) };
      case (#ok(_)) {};
    };
    let generated = switch (await* DocumentsLib.generate<system>(request)) {
      case (#err(e)) { return #err(e) };
      case (#ok(g)) { g };
    };
    let stored = storeInsert(
      caller,
      request.kind,
      request.language,
      generated.title,
      generated.body,
      DocumentsLib.sourceText(request.source),
    );
    #ok({
      id = stored.id;
      kind = stored.kind;
      language = stored.language;
      title = stored.title;
      body = stored.body;
      createdAt = stored.createdAt;
    });
  };
};
