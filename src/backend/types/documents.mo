/// Document-generation domain types for "Behördenpost KI".
///
/// The app has no sign-in. Document generation is a public, anonymous-callable
/// service backed by Caffeine Inference (backend path, model "router", no API
/// key). The frontend sends a document kind, a target language and the user's
/// input (a typed description or the text of a saved capture); the backend
/// generates the document text in the requested language and stores it for the
/// caller's principal.
///
/// ## Contract note — public document methods
///
/// Scoping is by caller principal. Anonymous callers still have a stable
/// principal per browser session, so "own entries only" is enforced
/// server-side: every stored document carries its `owner` principal and every
/// read filters on the caller.
///
/// - `generateDocument(request : GenerateDocumentRequest)`
///   → `Result<DocumentView, DocumentError>`
///   Update call. Open to anonymous callers — no sign-in, no approval, no
///   principal check. Validates the input, generates the document text in
///   `request.language`, stores it for the caller and returns the stored view.
///   Validation (all return `#err`, never a trap):
///   - input empty or whitespace-only → `#emptyInput`
///   - input shorter than `minInputLength` → `#inputTooShort`
///   - input longer than `maxInputLength` → `#inputTooLong`
///   Inference failure (no credentials, provider error, empty completion) is
///   surfaced as `#inferenceFailed(message)` — never an empty success.
///
/// - `listDocuments() → [DocumentView]`
///   Query. Returns only the caller's own documents, newest first.
///
/// - `getDocument(id : DocumentId) → Result<DocumentView, DocumentError>`
///   Query. Returns the document only when the caller owns it; otherwise
///   `#notFound` (a document owned by someone else is indistinguishable from a
///   missing one).
///
/// - `deleteDocument(id : DocumentId) → Result<(), DocumentError>`
///   Update. Owner only; removes the entry from the archive.
///
/// `Language` is the shared `Common.Language` variant `#de | #ru | #uk`.
import Common "../types/common";

module {
  /// Maximum accepted input length, in characters (Unicode scalar values).
  /// Longer input is rejected with `#inputTooLong`.
  public let maxInputLength : Nat = 4000;

  /// Minimum accepted input length, in characters. Shorter non-empty input is
  /// rejected with `#inputTooShort`.
  public let minInputLength : Nat = 10;

  /// The kind of official document the AI should produce.
  /// - `#antrag`   — Antrag (formal application).
  /// - `#brief`    — Brief (letter).
  /// - `#formular` — Formular (form).
  public type DocumentKind = {
    #antrag;
    #brief;
    #formular;
  };

  /// Monotonic identifier for a generated document.
  public type DocumentId = Nat;

  /// The user's input for a generation request.
  /// - `#description(text)` — a typed description of what the document is for.
  /// - `#capture(text)`     — the text of a saved capture (the frontend passes
  ///   the capture's text, so the backend needs no file access).
  public type DocumentSource = {
    #description : Text;
    #capture : Text;
  };

  /// A generation request as sent by the frontend.
  public type GenerateDocumentRequest = {
    /// Which kind of document to produce.
    kind : DocumentKind;
    /// The language the document must be written in.
    language : Common.Language;
    /// The user's input (description or capture text).
    source : DocumentSource;
  };

  /// Stored shape of a generated document. Never returned directly; the public
  /// API returns `DocumentView` without the owner field.
  public type GeneratedDocument = {
    /// Monotonic identifier.
    id : DocumentId;
    /// The principal that generated the document; used for scoping.
    owner : Principal;
    /// Which kind of document this is.
    kind : DocumentKind;
    /// The language the document is written in.
    language : Common.Language;
    /// Short title derived from the generated document.
    title : Text;
    /// The full generated document text.
    body : Text;
    /// The user's original input text.
    sourceText : Text;
    /// When the document was generated (nanoseconds since the Unix epoch).
    createdAt : Common.Timestamp;
  };

  /// Returned shape of a generated document (no owner field).
  public type DocumentView = {
    /// Monotonic identifier.
    id : DocumentId;
    /// Which kind of document this is.
    kind : DocumentKind;
    /// The language the document is written in.
    language : Common.Language;
    /// Short title derived from the generated document.
    title : Text;
    /// The full generated document text.
    body : Text;
    /// When the document was generated (nanoseconds since the Unix epoch).
    createdAt : Common.Timestamp;
  };

  /// Errors returned by the document methods.
  public type DocumentError = {
    /// The input was empty or whitespace-only.
    #emptyInput;
    /// The input was shorter than `minInputLength` characters.
    #inputTooShort;
    /// The input exceeded `maxInputLength` characters.
    #inputTooLong;
    /// The inference call failed (no credentials, provider error, or an empty
    /// completion). `message` is a human-readable reason.
    #inferenceFailed : Text;
    /// No document with that id exists for the caller.
    #notFound;
    /// The caller does not own the requested document.
    #notAuthorized;
  };
};
