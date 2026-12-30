import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import Expose "mo:caffeineai-oql/Expose";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Result "mo:core/Result";
import Time "mo:core/Time";

import Common "types/common";
import Captures "types/captures";
import Documents "types/documents";

import DocumentStore "lib/document-store";

import TranslationApi "mixins/translation-api";
import DocumentsApi "mixins/documents-api";
import ApiDocMixin "mixins/api-doc";

actor {
  // --- Retained stored state (kept intact, no longer exposed) ---
  // The app is now open (no sign-in, no approval). The access-approval state
  // and the per-principal captures are preserved in stable storage so no
  // existing user's private records are deleted or become publicly readable.
  // No public method reads or writes them any more.
  let accessControlState : AccessControl.AccessControlState;
  let accessRequests : Map.Map<Principal, Common.AccessRequest>;
  let operator : { var principal : ?Principal };
  let captures : Map.Map<Common.CaptureId, Captures.Capture>;
  let captureCounter : { var nextId : Nat };

  // --- Generated-document archive (owner-scoped) ---
  // Initialised by the pending migration 20270102_120000.mo.
  let documentStore : DocumentStore.State;

  // --- Public surface ---
  // Compatibility infrastructure only: the authorization mixin is retained so
  // the applied migration's AccessControl state stays valid. It gates nothing —
  // the app has no sign-in and no approval flow.
  include MixinAuthorization(accessControlState, null);

  // Anonymous-callable translation via Caffeine Inference.
  include TranslationApi();

  // Anonymous-callable document generation. The store closure stamps the
  // creation time, persists the record for the caller and returns it.
  include DocumentsApi(
    func(
      owner : Principal,
      kind : Documents.DocumentKind,
      language : Common.Language,
      title : Text,
      body : Text,
      sourceText : Text,
    ) : Documents.GeneratedDocument {
      let createdAt = Time.now();
      let id = DocumentStore.save(
        documentStore,
        owner,
        kind,
        language,
        title,
        body,
        sourceText,
        createdAt,
      );
      {
        id;
        owner;
        kind;
        language;
        title;
        body;
        sourceText;
        createdAt;
      };
    }
  );

  // Archive reads/writes, scoped to the caller principal. Anonymous callers
  // still have a stable principal per browser session, so "own entries only"
  // holds without any sign-in.
  public query ({ caller }) func listDocuments() : async [Documents.DocumentView] {
    DocumentStore.list(documentStore, caller);
  };

  public query ({ caller }) func getDocument(
    id : Documents.DocumentId,
  ) : async Result.Result<Documents.DocumentView, Documents.DocumentError> {
    DocumentStore.get(documentStore, caller, id);
  };

  public shared ({ caller }) func deleteDocument(
    id : Documents.DocumentId,
  ) : async Result.Result<(), Documents.DocumentError> {
    DocumentStore.remove(documentStore, caller, id);
  };

  include ApiDocMixin();

  // OQL: the captures entity is no longer exposed. The archive is local to the
  // browser, and the retained per-principal captures must not become readable
  // through OQL. The Expose mixin stays wired with an empty entity list so
  // schema()/execute() remain valid.
  include Expose({
    entities = [];
  });
};
