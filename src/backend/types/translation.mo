/// Translation domain types for "Behördenpost KI".
///
/// The app has no sign-in. Translation is a public, anonymous-callable service
/// backed by Caffeine Inference (backend path). The frontend sends source text
/// plus a source and target language; the backend returns the translated text.
///
/// ## Contract note — public translation method
///
/// - `translate(text : Text, source : Language, target : Language)`
///   → `Result<TranslationResult, TranslationError>`
///   Open to anonymous callers — no sign-in, no approval, no principal check.
///   Validation (all return `#err`, never a trap):
///   - `text` empty or whitespace-only → `#emptyText`
///   - `text` longer than `maxTextLength` (5000 characters) → `#textTooLong`
///   - `source == target` → `#sameLanguage`
///   On success returns `#ok({ text; source; target })` where `text` is the
///   translated string in `target`.
///   Inference failure (no credentials, provider error, empty completion) is
///   surfaced as `#inferenceFailed(message)` — never an empty success.
///
/// `Language` is the shared `Common.Language` variant `#de | #ru | #uk`.
import Common "../types/common";

module {
  /// Maximum accepted source-text length, in characters (Unicode scalar
  /// values). Longer input is rejected with `#textTooLong`.
  public let maxTextLength : Nat = 5000;

  /// Successful translation payload.
  public type TranslationResult = {
    /// The translated text, in `target`.
    text : Text;
    /// The language the source text was given in.
    source : Common.Language;
    /// The language the result is written in.
    target : Common.Language;
  };

  /// Errors returned by `translate`.
  public type TranslationError = {
    /// The source text was empty or whitespace-only.
    #emptyText;
    /// The source text exceeded `maxTextLength` characters.
    #textTooLong;
    /// Source and target language were identical.
    #sameLanguage;
    /// The inference call failed (no credentials, provider error, or an empty
    /// completion). `message` is a human-readable reason.
    #inferenceFailed : Text;
  };
};
