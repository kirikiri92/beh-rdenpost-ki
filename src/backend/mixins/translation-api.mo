/// Public translation API for "Behördenpost KI".
///
/// Open to anonymous callers: no sign-in, no approval, no principal check.
/// The method validates input and delegates to the inference-backed domain
/// logic. Failures are returned as `#err`, never as an empty success.
import Common "../types/common";
import Translation "../types/translation";
import TranslationLib "../lib/translation";
import Result "mo:core/Result";

mixin () {
  /// Translate `text` from `source` to `target` (German, Russian, Ukrainian).
  /// Anonymous-callable. See `types/translation.mo` for validation rules.
  public shared func translate(
    text : Text,
    source : Common.Language,
    target : Common.Language,
  ) : async Result.Result<Translation.TranslationResult, Translation.TranslationError> {
    switch (TranslationLib.validate(text, source, target)) {
      case (#err(e)) { return #err(e) };
      case (#ok(_)) {};
    };
    await* TranslationLib.translate<system>(text, source, target);
  };
};
