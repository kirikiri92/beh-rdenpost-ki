/// Capture domain types for "Behördenpost KI".
///
/// A capture is a document the user brought into the app either as a camera
/// photo, as dictated text, or as typed text. Every capture is owned by exactly
/// one principal and is only ever visible to that principal — the operator does
/// not see other users' captures.
///
/// ## Contract note — public capture methods
///
/// All capture methods are gated by the access check: an anonymous caller gets
/// `#notAuthenticated`, a signed-in but unapproved caller gets `#notApproved`.
/// Every method is owner-scoped: it only ever reads or mutates captures whose
/// `owner` equals the caller's principal. The operator has no cross-user read.
///
/// - `createCameraCapture(title : Text, fileRef : Text, language : Language)`
///   → `Result<CaptureView, CaptureError>`
///   Stores a `#camera` capture. `fileRef` is the object-storage hash of the
///   uploaded image (required, non-empty). `recognizedText` is `null`.
///   Errors: `#notAuthenticated`, `#notApproved`, `#invalidInput` (empty title
///   or empty fileRef).
///
/// - `createVoiceCapture(title : Text, recognizedText : Text, language : Language)`
///   → `Result<CaptureView, CaptureError>`
///   Stores a `#voice` capture. `recognizedText` is the dictated text
///   (required, non-empty). `fileRef` is `null`.
///   Errors: `#notAuthenticated`, `#notApproved`, `#invalidInput` (empty title
///   or empty recognizedText).
///
/// - `createTextCapture(title : Text, text : Text, language : Language)`
///   → `Result<CaptureView, CaptureError>`
///   Stores a `#text` capture ("Text schreiben"). The typed `text` is stored
///   verbatim in `recognizedText`; `fileRef` is `null`. `title` and `text` are
///   both required and must be non-empty after trimming.
///   Errors: `#notAuthenticated`, `#notApproved`, `#invalidInput` (empty title
///   or empty text).
///
/// - `listMyCaptures()` → `[CaptureView]`
///   Returns the caller's own captures, newest first (`createdAt` descending,
///   ties broken by `id` descending). This is the archive listing: it already
///   covers camera, voice and text captures with `kind` and `createdAt`, so no
///   separate archive query is needed. Never returns other principals' captures.
///
/// - `getMyCapture(id : CaptureId)` → `Result<CaptureView, CaptureError>`
///   Opens one of the caller's own captures (archive "open entry").
///   Errors: `#notAuthenticated`, `#notApproved`, `#notFound(id)` when the id
///   does not exist or is owned by another principal (indistinguishable on
///   purpose, so ownership is never leaked).
///
/// - `deleteMyCapture(id : CaptureId)` → `Result<(), CaptureError>`
///   Deletes one of the caller's own captures (archive "delete entry").
///   Errors: `#notAuthenticated`, `#notApproved`, `#notFound(id)` when the id
///   does not exist or is owned by another principal.
///
/// `createdAt` is nanoseconds since the Unix epoch (`Timestamp = Int`).
/// `language` is the UI language active at capture time.
import Common "../types/common";

module {
  /// How the document was captured.
  /// - `#camera` — a photo taken with the device camera.
  /// - `#voice`  — text dictated via the browser's speech recognition.
  /// - `#text`   — text typed directly by the user ("Text schreiben").
  public type CaptureKind = {
    #camera;
    #voice;
    #text;
  };

  /// A stored capture record, owned by exactly one principal.
  public type Capture = {
    /// Monotonic identifier, unique across the canister.
    id : Common.CaptureId;
    /// The principal that owns this capture. Never returned to other callers.
    owner : Principal;
    /// Camera photo, dictated text, or typed text.
    kind : CaptureKind;
    /// User-facing title for the capture.
    title : Text;
    /// Text content of the capture: recognized text for `#voice`, the typed
    /// text for `#text`, and `null` for `#camera` captures.
    recognizedText : ?Text;
    /// Reference to the image stored via object-storage for `#camera`
    /// captures. `null` for `#voice` and `#text` captures.
    fileRef : ?Text;
    /// When the capture was created.
    createdAt : Common.Timestamp;
    /// UI language active at capture time.
    language : Common.Language;
  };

  /// Public view of a capture returned to its owner. Omits the owner field
  /// because the caller is always the owner.
  public type CaptureView = {
    id : Common.CaptureId;
    kind : CaptureKind;
    title : Text;
    recognizedText : ?Text;
    fileRef : ?Text;
    createdAt : Common.Timestamp;
    language : Common.Language;
  };

  /// Errors returned by the capture methods.
  public type CaptureError = {
    /// The caller is not signed in (anonymous principal).
    #notAuthenticated;
    /// The caller has not been approved by the operator yet.
    #notApproved;
    /// No capture with this id exists for the caller.
    #notFound : Common.CaptureId;
    /// A required field was missing or empty (e.g. empty title).
    #invalidInput : Text;
  };
};
