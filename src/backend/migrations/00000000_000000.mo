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

  type CaptureKind = { #camera; #voice };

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

  public type OldActor = {};

  public type NewActor = {
    accessControlState : AccessControl.AccessControlState;
    accessRequests : Map.Map<Principal, AccessRequest>;
    operator : { var principal : ?Principal };
    captures : Map.Map<Nat, Capture>;
    captureCounter : { var nextId : Nat };
  };

  public func migration(old : OldActor) : NewActor {
    ignore old;
    {
      accessControlState = AccessControl.initState();
      accessRequests = Map.empty();
      operator = { var principal = null };
      captures = Map.empty();
      captureCounter = { var nextId = 0 };
    };
  };
};
