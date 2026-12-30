/// Translation domain logic for "Behördenpost KI".
///
/// Validates the request, builds a language-pinned prompt, and calls Caffeine
/// Inference through the backend path. No sign-in: any caller may translate.
import Common "../types/common";
import Translation "../types/translation";
import ChatApi "mo:caffeineai-inference-client/Apis/ChatApi";
import ChatCompletionRequest "mo:caffeineai-inference-client/Models/ChatCompletionRequest";
import ChatCompletionRequestMessageOneOf2 "mo:caffeineai-inference-client/Models/ChatCompletionRequestMessageOneOf2";
import { fromEnv } "mo:caffeineai-inference-client/Config";
import Char "mo:core/Char";
import Result "mo:core/Result";

module {
  /// Human-readable language name used in the prompt.
  func languageName(language : Common.Language) : Text {
    switch (language) {
      case (#de) { "German" };
      case (#ru) { "Russian" };
      case (#uk) { "Ukrainian" };
    };
  };

  /// `true` when `text` is empty or contains only whitespace.
  func isBlank(text : Text) : Bool {
    text.trim(#predicate(func c = c.isWhitespace())).size() == 0;
  };

  /// Validate a translation request. Returns `#ok(())` when the request may be
  /// sent to inference, otherwise the matching `TranslationError`.
  public func validate(
    text : Text,
    source : Common.Language,
    target : Common.Language,
  ) : Result.Result<(), Translation.TranslationError> {
    if (isBlank(text)) {
      return #err(#emptyText);
    };
    if (text.size() > Translation.maxTextLength) {
      return #err(#textTooLong);
    };
    if (source == target) {
      return #err(#sameLanguage);
    };
    #ok(());
  };

  /// Build the instruction prompt that pins the target language and asks for
  /// the translated text only.
  func buildPrompt(text : Text, source : Common.Language, target : Common.Language) : Text {
    let sourceName = languageName(source);
    let targetName = languageName(target);
    "You are a professional translator for official correspondence. " #
    "Translate the text below from " # sourceName # " into " # targetName # ". " #
    "The source language is " # sourceName # " and the target language is " # targetName # ". " #
    "Translate into " # targetName # " only; never answer in " # sourceName # ". " #
    "Preserve the original meaning, tone and formatting. " #
    "Do not transliterate, do not add explanations, notes, quotes or the original text. " #
    "Return ONLY the translated text in " # targetName # ".\n\n" #
    "Text to translate:\n" # text;
  };

  /// Strip surrounding whitespace and a single pair of wrapping quotes (straight
  /// or typographic) that a model sometimes adds around its answer.
  func cleanOutput(raw : Text) : Text {
    var out = raw.trim(#predicate(func c = c.isWhitespace()));
    let quotePairs : [(Text, Text)] = [
      ("\"", "\""),
      ("'", "'"),
      ("\u{201C}", "\u{201D}"),
      ("\u{00AB}", "\u{00BB}"),
      ("\u{201E}", "\u{201C}"),
    ];
    var changed = true;
    while (changed) {
      changed := false;
      for ((open, close) in quotePairs.values()) {
        if (out.size() >= 2 and out.startsWith(#text open) and out.endsWith(#text close)) {
          out := out.trimStart(#text open).trimEnd(#text close);
          out := out.trim(#predicate(func c = c.isWhitespace()));
          changed := true;
        };
      };
    };
    out;
  };

  /// Translate `text` from `source` to `target` via Caffeine Inference.
  /// Assumes `validate` already passed. Returns the translated text.
  public func translate<system>(
    text : Text,
    source : Common.Language,
    target : Common.Language,
  ) : async* Result.Result<Translation.TranslationResult, Translation.TranslationError> {
    let config = fromEnv<system>();
    let userMessage = ChatCompletionRequestMessageOneOf2.JSON.init({
      content = #string(buildPrompt(text, source, target));
      role = #user;
    });
    let req = ChatCompletionRequest.JSON.init({
      messages = [#user(userMessage)];
      model = "router";
    });
    let resp = try {
      await* ChatApi.createChatCompletion(config, req);
    } catch (e) {
      return #err(#inferenceFailed(e.message()));
    };
    if (resp.choices.size() == 0) {
      return #err(#inferenceFailed("Inference returned no choices"));
    };
    let translated = switch (resp.choices[0].message.content) {
      case (?content) { cleanOutput(content) };
      case null { "" };
    };
    if (translated.size() == 0) {
      return #err(#inferenceFailed("Inference returned no text content"));
    };
    #ok({ text = translated; source; target });
  };
};
