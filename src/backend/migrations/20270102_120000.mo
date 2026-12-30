import AccessControl "mo:caffeineai-authorization/access-control";
import List "mo:core/List";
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

  // New document-store shapes (mirror lib/document-store.mo State).
  type DocumentKind = { #antrag; #brief; #formular };

  type GeneratedDocument = {
    id : Nat;
    owner : Principal;
    kind : DocumentKind;
    language : Language;
    title : Text;
    body : Text;
    sourceText : Text;
    createdAt : Timestamp;
  };

  type DocumentStoreState = {
    documents : Map.Map<Nat, GeneratedDocument>;
    byOwner : Map.Map<Principal, List.List<Nat>>;
    counter : { var nextId : Nat };
  };

  public type OldActor = {
    accessControlState : AccessControl.AccessControlState;
    accessRequests : Map.Map<Principal, AccessRequest>;
    operator : { var principal : ?Principal };
    captures : Map.Map<Nat, Capture>;
    captureCounter : { var nextId : Nat };
  };

  public type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    accessRequests : Map.Map<Principal, AccessRequest>;
    operator : { var principal : ?Principal };
    captures : Map.Map<Nat, Capture>;
    captureCounter : { var nextId : Nat };
    documentStore : DocumentStoreState;
  };

  public func migration(old : OldActor) : NewActor {
    {
      accessControlState = old.accessControlState;
      accessRequests = old.accessRequests;
      operator = old.operator;
      captures = old.captures;
      captureCounter = old.captureCounter;
      documentStore = {
        documents = Map.empty();
        byOwner = Map.empty();
        counter = { var nextId = 0 };
      };
    };
  };
};
