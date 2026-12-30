/// Shared, cross-domain types for "Behördenpost KI".
///
/// This module holds the primitives every domain reuses: identifiers,
/// timestamps, the UI language tag, and the access-approval model that gates
/// the whole private app.
module {
  /// Monotonic identifier for a capture record.
  public type CaptureId = Nat;

  /// Wall-clock timestamp in nanoseconds since the Unix epoch.
  /// Produced with `Time.now()` (signed `Int` nanoseconds).
  public type Timestamp = Int;

  /// UI language the user was working in when a capture was created.
  /// The frontend starts on `#de` and can switch to `#ru` or `#uk`.
  /// Passed unchanged to every `create*Capture` method and echoed back in
  /// `CaptureView.language`; it never affects access control.
  public type Language = {
    #de;
    #ru;
    #uk;
  };

  /// Lifecycle of a principal's access request.
  /// - `#pending`  — requested, waiting for the operator's decision.
  /// - `#approved` — the operator granted access; the user may capture.
  /// - `#rejected` — the operator denied access; the user may not capture.
  public type AccessStatus = {
    #pending;
    #approved;
    #rejected;
  };

  /// One access request, keyed by the requesting principal.
  /// The first caller to initialize the app becomes the operator (admin) and
  /// is implicitly approved; every other signed-in principal starts `#pending`.
  public type AccessRequest = {
    /// The principal that requested access.
    principal : Principal;
    /// Optional display name the user supplied with the request.
    displayName : ?Text;
    /// Current decision state.
    status : AccessStatus;
    /// When the request was first created.
    requestedAt : Timestamp;
    /// When the operator approved or rejected it; `null` while pending.
    decidedAt : ?Timestamp;
  };

  /// Public view of the caller's own access state, returned by
  /// `getMyAccessStatus`. Never exposes other principals' requests.
  public type MyAccessStatus = {
    /// The caller's principal.
    principal : Principal;
    /// `true` when the caller is the operator (admin).
    isOperator : Bool;
    /// The caller's current access status.
    status : AccessStatus;
    /// The display name the caller supplied, if any.
    displayName : ?Text;
    /// When the caller's request was created.
    requestedAt : Timestamp;
  };

  /// Errors returned by the access-approval methods.
  public type AccessError = {
    /// The caller is not signed in (anonymous principal).
    #notAuthenticated;
    /// The caller is not the operator; operator-only method.
    #notOperator;
    /// No access request exists for the given principal.
    #requestNotFound : Principal;
    /// The caller has not been approved yet and may not capture.
    #notApproved;
  };
};
