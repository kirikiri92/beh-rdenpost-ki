/// Document-generation domain logic for "Behördenpost KI".
///
/// Validates the request, builds a kind- and language-pinned prompt, and calls
/// Caffeine Inference through the backend path. No sign-in: any caller may
/// generate a document. Storage is deliberately kept out of this module — the
/// mixin persists the result through the document store.
import Common "../types/common";
import Documents "../types/documents";
import ChatApi "mo:caffeineai-inference-client/Apis/ChatApi";
import ChatCompletionRequest "mo:caffeineai-inference-client/Models/ChatCompletionRequest";
import ChatCompletionRequestMessageOneOf2 "mo:caffeineai-inference-client/Models/ChatCompletionRequestMessageOneOf2";
import { fromEnv } "mo:caffeineai-inference-client/Config";
import Char "mo:core/Char";
import Result "mo:core/Result";

module {
  /// The generated text returned by this module (no storage fields).
  public type GeneratedText = {
    /// Short title in the target language.
    title : Text;
    /// Full document body in the target language.
    body : Text;
  };

  /// Human-readable language name used in the prompt.
  func languageName(language : Common.Language) : Text {
    switch (language) {
      case (#de) { "German" };
      case (#ru) { "Russian" };
      case (#uk) { "Ukrainian" };
    };
  };

  /// Human-readable document-kind description used in the prompt.
  func kindName(kind : Documents.DocumentKind) : Text {
    switch (kind) {
      case (#antrag) { "a formal application (Antrag)" };
      case (#brief) { "a formal letter (Brief)" };
      case (#formular) { "a filled-in form (Formular) with labelled fields and lines" };
    };
  };

  /// `true` when `text` is empty or contains only whitespace.
  func isBlank(text : Text) : Bool {
    text.trim(#predicate(func c = c.isWhitespace())).size() == 0;
  };

  /// Extract the input text from a request source.
  public func sourceText(source : Documents.DocumentSource) : Text {
    switch (source) {
      case (#description(text)) { text };
      case (#capture(text)) { text };
    };
  };

  /// Validate a generation request. Returns `#ok(())` when the request may be
  /// sent to inference, otherwise the matching `DocumentError`.
  public func validate(request : Documents.GenerateDocumentRequest) : Result.Result<(), Documents.DocumentError> {
    let text = sourceText(request.source);
    if (isBlank(text)) {
      return #err(#emptyInput);
    };
    if (text.size() < Documents.minInputLength) {
      return #err(#inputTooShort);
    };
    if (text.size() > Documents.maxInputLength) {
      return #err(#inputTooLong);
    };
    #ok(());
  };

  /// Build the instruction prompt that pins the document kind and the target
  /// language and asks for the finished document only.
  func buildPrompt(request : Documents.GenerateDocumentRequest) : Text {
    let text = sourceText(request.source);
    "You are an assistant that drafts official German-style correspondence. " #
    "Write " # kindName(request.kind) # " based on the user's input below. " #
    "Write the ENTIRE document in " # languageName(request.language) # " only. " #
    "Do not use any other language, not even for headings or labels. " #
    "The document must be complete and ready to send: include a subject line, " #
    "a salutation, a well-structured body, and a closing with a signature line. " #
    "For a form, lay it out as labelled fields with lines to fill in. " #
    "Return ONLY the document text, with no commentary, notes, explanations or markdown fences.\n\n" #
    "User input:\n" # text;
  };

  /// Derive a short title from the generated body: the first non-empty line,
  /// trimmed and capped, falling back to a kind-based default.
  func deriveTitle(body : Text, kind : Documents.DocumentKind, language : Common.Language) : Text {
    let firstLine = switch (body.split(#char('\n')).next()) {
      case (?line) { line.trim(#predicate(func c = c.isWhitespace())) };
      case null { "" };
    };
    if (firstLine.size() > 0) {
      let capped = if (firstLine.size() > 80) {
        Text.fromIter(firstLine.toIter().take(80));
      } else {
        firstLine;
      };
      return capped;
    };
    switch (kind) {
      case (#antrag) {
        switch (language) {
          case (#de) { "Antrag" };
          case (#ru) { "Заявление" };
          case (#uk) { "Заява" };
        };
      };
      case (#brief) {
        switch (language) {
          case (#de) { "Brief" };
          case (#ru) { "Письмо" };
          case (#uk) { "Лист" };
        };
      };
      case (#formular) {
        switch (language) {
          case (#de) { "Formular" };
          case (#ru) { "Формуляр" };
          case (#uk) { "Формуляр" };
        };
      };
    };
  };

  /// Generate a document via Caffeine Inference. Assumes `validate` already
  /// passed. Returns the title and full body in the requested language.
  public func generate<system>(
    request : Documents.GenerateDocumentRequest,
  ) : async* Result.Result<GeneratedText, Documents.DocumentError> {
    let config = fromEnv<system>();
    let userMessage = ChatCompletionRequestMessageOneOf2.JSON.init({
      content = #string(buildPrompt(request));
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
    let body = switch (resp.choices[0].message.content) {
      case (?content) { content.trim(#predicate(func c = c.isWhitespace())) };
      case null { "" };
    };
    if (body.size() == 0) {
      return #err(#inferenceFailed("Inference returned no text content"));
    };
    #ok({ title = deriveTitle(body, request.kind, request.language); body });
  };
};
