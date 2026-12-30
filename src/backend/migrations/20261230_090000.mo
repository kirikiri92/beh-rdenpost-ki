import AccessControl "mo:caffeineai-authorization/access-control";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  // Self-contained copies of the shared types (migrations may not import
  // project modules).
  type Timestamp = Int;

  type Language = { #de; #ru; #uk };

  type AccessStatus = { #pending; #approved; #rejected };

  type AccessRequest = {
    principal : Principal;
    displayName : ?Text;
    status : AccessStatus;
    requestedAt : Timestamp;
    decidedAt : ?Timestamp;
  };

  // Previous capture shape: only camera and voice captures existed.
  type OldCaptureKind = { #camera; #voice };

  type OldCapture = {
    id : Nat;
    owner : Principal;
    kind : OldCaptureKind;
    title : Text;
    recognizedText : ?Text;
    fileRef : ?Text;
    createdAt : Timestamp;
    language : Language;
  };

  // New capture shape: adds the `#text` kind ("Text schreiben").
  type CaptureKind = { #camera; #voice; #text };

  type Capture = {
    id : Nat;
    owner : Principal;
    kind : CaptureKind;
    title : Text;
    recognizedText : ?Text;
    fileRef : ?Text;
    createdAt : Timestamp;
    language : Language;
  };

  public type OldActor = {
    accessControlState : AccessControl.AccessControlState;
    accessRequests : Map.Map<Principal, AccessRequest>;
    operator : { var principal : ?Principal };
    captures : Map.Map<Nat, OldCapture>;
    captureCounter : { var nextId : Nat };
  };

  public type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    accessRequests : Map.Map<Principal, AccessRequest>;
    operator : { var principal : ?Principal };
    captures : Map.Map<Nat, Capture>;
    captureCounter : { var nextId : Nat };
  };

  public func migration(old : OldActor) : NewActor {
    let captures = Map.empty<Nat, Capture>();
    for ((id, c) in old.captures.entries()) {
      let kind : CaptureKind = switch (c.kind) {
        case (#camera) { #camera };
        case (#voice) { #voice };
      };
      captures.add(id, {
        id = c.id;
        owner = c.owner;
        kind;
        title = c.title;
        recognizedText = c.recognizedText;
        fileRef = c.fileRef;
        createdAt = c.createdAt;
        language = c.language;
      });
    };
    {
      accessControlState = old.accessControlState;
      accessRequests = old.accessRequests;
      operator = old.operator;
      captures;
      captureCounter = old.captureCounter;
    };
  };
};
