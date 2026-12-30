/// Behavioral API documentation for "Behördenpost KI".
///
/// Static Markdown describing the backend's public surface for AI assistants
/// reading it through the ICP MCP connector. Reads no state.

mixin () {
  public query func getApiDoc() : async Text {
    "# Behördenpost KI — Backend API\n\n" #
    "## Purpose\n\n" #
    "This backend provides two public services for an open, sign-in-free civic app:\n\n" #
    "1. **Translation** between German, Russian and Ukrainian using an LLM (Caffeine Inference).\n" #
    "2. **Document generation**: the AI drafts an Antrag (formal application), Brief (letter) or Formular (form) in German, Russian or Ukrainian from a user's description or the text of a saved capture, and stores it in a per-caller archive.\n\n" #
    "## Authentication and authorization\n\n" #
    "- No sign-in and no approval are required. Every method is callable by anonymous and signed-in callers alike.\n" #
    "- There is no registration step and no role model. No principal check gates any method.\n" #
    "- The app's frontend does not gate access behind Internet Identity; a direct API caller needs no identity.\n" #
    "- **Document scoping is by caller principal.** Every generated document is stored under the principal that created it, and every archive read filters on the caller. An anonymous caller still has a stable principal per browser session, so \"own entries only\" holds without sign-in. A different principal (a different browser session, or a signed-in identity) sees a different, empty archive.\n\n" #
    "## Methods\n\n" #
    "### `translate(text : Text, source : Language, target : Language) -> Result<TranslationResult, TranslationError>`\n\n" #
    "Update call. Translates `text` from `source` into `target`.\n\n" #
    "- `Language` is the variant `#de` (German), `#ru` (Russian) or `#uk` (Ukrainian).\n" #
    "- `text` is the source string, measured in Unicode scalar values (characters).\n" #
    "- On success returns `#ok({ text : Text; source : Language; target : Language })`, where `text` is the translated string in `target`.\n\n" #
    "Validation (returned as `#err`, never a trap):\n\n" #
    "- `#emptyText` — `text` is empty or whitespace-only.\n" #
    "- `#textTooLong` — `text` exceeds 5000 characters.\n" #
    "- `#sameLanguage` — `source` equals `target`.\n" #
    "- `#inferenceFailed(message : Text)` — the inference call failed (provider error, no credentials, or an empty completion). `message` is a human-readable reason. A failure is never reported as an empty success.\n\n" #
    "### `generateDocument(request : GenerateDocumentRequest) -> Result<DocumentView, DocumentError>`\n\n" #
    "Update call. Generates a document of the requested kind in the requested language from the caller's input, stores it for the caller, and returns the stored view.\n\n" #
    "- `request.kind` is `#antrag` (Antrag / formal application), `#brief` (Brief / letter) or `#formular` (Formular / form).\n" #
    "- `request.language` is `#de`, `#ru` or `#uk`; the entire document is written in that language.\n" #
    "- `request.source` is `#description(text)` (a typed description) or `#capture(text)` (the text of a saved capture). Both carry the input as `Text`.\n" #
    "- On success returns `#ok(DocumentView)` where `DocumentView = { id : Nat; kind : DocumentKind; language : Language; title : Text; body : Text; createdAt : Int }`.\n\n" #
    "Validation (returned as `#err`, never a trap):\n\n" #
    "- `#emptyInput` — the input is empty or whitespace-only.\n" #
    "- `#inputTooShort` — the input is shorter than 10 characters.\n" #
    "- `#inputTooLong` — the input exceeds 4000 characters.\n" #
    "- `#inferenceFailed(message : Text)` — the inference call failed (provider error, no credentials, or an empty completion).\n\n" #
    "### `listDocuments() -> [DocumentView]`\n\n" #
    "Query call. Returns only the caller's own documents, newest first (descending id). An empty array when the caller has none.\n\n" #
    "### `getDocument(id : DocumentId) -> Result<DocumentView, DocumentError>`\n\n" #
    "Query call. Returns the document only when the caller owns it.\n\n" #
    "- `#ok(DocumentView)` — the caller's document.\n" #
    "- `#notFound` — no document with that id exists for the caller (a document owned by someone else is indistinguishable from a missing one).\n\n" #
    "### `deleteDocument(id : DocumentId) -> Result<(), DocumentError>`\n\n" #
    "Update call. Removes one of the caller's own documents from the archive.\n\n" #
    "- `#ok(())` — removed.\n" #
    "- `#notFound` — no document with that id exists for the caller.\n" #
    "- `#notAuthorized` — the document exists but belongs to another principal.\n\n" #
    "## Units and encoding\n\n" #
    "- Text is UTF-8 `Text`.\n" #
    "- `createdAt` is a signed `Int` timestamp in nanoseconds since the Unix epoch (produced with `Time.now()`). Divide by 1,000,000,000 for seconds.\n" #
    "- `DocumentId` is a monotonic `Nat`.\n" #
    "- `Language` values are the exact variant tags `#de`, `#ru`, `#uk`; `DocumentKind` values are `#antrag`, `#brief`, `#formular`.\n\n" #
    "## Lifecycle and polling\n\n" #
    "- `translate` and `generateDocument` are single update calls that complete when the result is ready (typically a few seconds). There is no job id and nothing to poll; await the call's result.\n" #
    "- `listDocuments` and `getDocument` are queries and return immediately.\n\n" #
    "## Retry safety\n\n" #
    "- `translate` is read-only with respect to canister state: it stores nothing, so retrying a failed or timed-out call is safe.\n" #
    "- `generateDocument` is **not idempotent**: one successful call creates exactly one stored document. Retrying after a timeout may create a duplicate entry in the archive; list the archive before retrying if duplicates matter.\n" #
    "- `deleteDocument` is idempotent in effect: a second call for the same id returns `#notFound`.\n" #
    "- A retry may return a slightly different wording because the model samples its output; the meaning is preserved.\n\n" #
    "## Gotchas\n\n" #
    "- The generation and translation calls perform an outbound HTTPS request, so they cost cycles and take seconds; do not call them in a tight loop.\n" #
    "- The archive is scoped to the caller principal. An anonymous caller's principal is stable only within one browser session; clearing storage or switching identity yields a different, empty archive.\n" #
    "- `getApiDoc` is a query and returns this static document.\n";
  };
};
