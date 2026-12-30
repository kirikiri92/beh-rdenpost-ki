/// Persisted archive of generated documents for "Behördenpost KI".
///
/// Pure state module: owns the stored documents and the per-owner index. It
/// contains no inference logic and no authorization guards — the caller
/// principal is passed in by the API layer, which is the only place that knows
/// who is calling.
///
/// Scoping is by owner principal. Anonymous callers still have a stable
/// principal per browser session, so "own entries only" is enforced here by
/// filtering every read on the supplied owner.
import Common "../types/common";
import Documents "../types/documents";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Result "mo:core/Result";

module {
  public type DocumentId = Documents.DocumentId;
  public type GeneratedDocument = Documents.GeneratedDocument;
  public type DocumentView = Documents.DocumentView;
  public type DocumentError = Documents.DocumentError;
  public type DocumentKind = Documents.DocumentKind;
  public type Language = Common.Language;
  public type Timestamp = Common.Timestamp;

  /// Persisted document-store state. Held by the composition root in a single
  /// stable field.
  public type State = {
    /// All stored documents, keyed by id.
    documents : Map.Map<DocumentId, GeneratedDocument>;
    /// Per-owner index of document ids (append order = creation order).
    byOwner : Map.Map<Principal, List.List<DocumentId>>;
    /// Next id to assign.
    counter : { var nextId : Nat };
  };

  /// Fresh, empty state (empty maps, empty index, counter 0).
  public func initState() : State {
    {
      documents = Map.empty();
      byOwner = Map.empty();
      counter = { var nextId = 0 };
    };
  };

  /// Project a stored document to its public view (drops the owner field).
  public func toView(doc : GeneratedDocument) : DocumentView {
    {
      id = doc.id;
      kind = doc.kind;
      language = doc.language;
      title = doc.title;
      body = doc.body;
      createdAt = doc.createdAt;
    };
  };

  /// Store a new document for `owner`, assigning the next id and updating the
  /// owner index. Returns the assigned id.
  public func save(
    state : State,
    owner : Principal,
    kind : DocumentKind,
    language : Language,
    title : Text,
    body : Text,
    sourceText : Text,
    createdAt : Timestamp,
  ) : DocumentId {
    let id = state.counter.nextId;
    state.counter.nextId := id + 1;
    state.documents.add(id, {
      id;
      owner;
      kind;
      language;
      title;
      body;
      sourceText;
      createdAt;
    });
    let ids = switch (state.byOwner.get(owner)) {
      case (?existing) { existing };
      case null {
        let fresh = List.empty<DocumentId>();
        state.byOwner.add(owner, fresh);
        fresh;
      };
    };
    ids.add(id);
    id;
  };

  /// List only `owner`'s documents, newest first (descending id).
  public func list(state : State, owner : Principal) : [DocumentView] {
    let ids = switch (state.byOwner.get(owner)) {
      case (?existing) { existing };
      case null { return [] };
    };
    let views = List.empty<DocumentView>();
    let snapshot = ids.toArray();
    var i = snapshot.size();
    while (i > 0) {
      i -= 1;
      switch (state.documents.get(snapshot[i])) {
        case (?doc) { views.add(toView(doc)) };
        case null {};
      };
    };
    views.toArray();
  };

  /// Fetch one document for `owner`. `#notFound` when absent, `#notAuthorized`
  /// when it belongs to another principal.
  public func get(
    state : State,
    owner : Principal,
    id : DocumentId,
  ) : Result.Result<DocumentView, DocumentError> {
    switch (state.documents.get(id)) {
      case null { #err(#notFound) };
      case (?doc) {
        if (Principal.equal(doc.owner, owner)) {
          #ok(toView(doc));
        } else {
          #err(#notAuthorized);
        };
      };
    };
  };

  /// Remove one document for `owner`. Owner only.
  public func remove(
    state : State,
    owner : Principal,
    id : DocumentId,
  ) : Result.Result<(), DocumentError> {
    switch (state.documents.get(id)) {
      case null { #err(#notFound) };
      case (?doc) {
        if (not Principal.equal(doc.owner, owner)) {
          return #err(#notAuthorized);
        };
        state.documents.remove(id);
        switch (state.byOwner.get(owner)) {
          case (?ids) {
            let kept = List.empty<DocumentId>();
            for (existing in ids.values()) {
              if (existing != id) { kept.add(existing) };
            };
            state.byOwner.add(owner, kept);
          };
          case null {};
        };
        #ok(());
      };
    };
  };
};
