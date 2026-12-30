import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Cell {
    value: Value;
    name: string;
}
export type DocumentError = {
    __kind__: "inferenceFailed";
    inferenceFailed: string;
} | {
    __kind__: "notAuthorized";
    notAuthorized: null;
} | {
    __kind__: "emptyInput";
    emptyInput: null;
} | {
    __kind__: "notFound";
    notFound: null;
} | {
    __kind__: "inputTooLong";
    inputTooLong: null;
} | {
    __kind__: "inputTooShort";
    inputTooShort: null;
};
export type DocumentId = bigint;
export type DocumentSource = {
    __kind__: "description";
    description: string;
} | {
    __kind__: "capture";
    capture: string;
};
export interface DocumentView {
    id: DocumentId;
    title: string;
    body: string;
    kind: DocumentKind;
    createdAt: Timestamp;
    language: Language;
}
export type Error_ = {
    __kind__: "FrontendOriginsNotConfigured";
    FrontendOriginsNotConfigured: null;
} | {
    __kind__: "MixedSsoSources";
    MixedSsoSources: {
        otherKeys: Array<string>;
        ssoKeys: Array<string>;
    };
} | {
    __kind__: "Stale";
    Stale: {
        ageNs: bigint;
    };
} | {
    __kind__: "MalformedCandid";
    MalformedCandid: null;
} | {
    __kind__: "AmbiguousAttribute";
    AmbiguousAttribute: {
        field: string;
        sources: Array<string>;
    };
} | {
    __kind__: "NoAttributes";
    NoAttributes: null;
} | {
    __kind__: "UnknownNonce";
    UnknownNonce: null;
} | {
    __kind__: "UntrustedSsoSource";
    UntrustedSsoSource: {
        domain: string;
    };
} | {
    __kind__: "MissingField";
    MissingField: string;
} | {
    __kind__: "FrontendOriginMismatch";
    FrontendOriginMismatch: {
        got: string;
        expected: Array<string>;
    };
};
export interface GenerateDocumentRequest {
    source: DocumentSource;
    kind: DocumentKind;
    language: Language;
}
export type Result = {
    __kind__: "ok";
    ok: TranslationResult;
} | {
    __kind__: "err";
    err: TranslationError;
};
export type Result_1 = {
    __kind__: "ok";
    ok: DocumentView;
} | {
    __kind__: "err";
    err: DocumentError;
};
export type Result_2 = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: DocumentError;
};
export type Result_3 = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: Error_;
};
export interface Result__1 {
    hasMore: boolean;
    rows: Array<Array<Cell>>;
}
export type Timestamp = bigint;
export type TranslationError = {
    __kind__: "inferenceFailed";
    inferenceFailed: string;
} | {
    __kind__: "emptyText";
    emptyText: null;
} | {
    __kind__: "textTooLong";
    textTooLong: null;
} | {
    __kind__: "sameLanguage";
    sameLanguage: null;
};
export interface TranslationResult {
    source: Language;
    text: string;
    target: Language;
}
export type Value = {
    __kind__: "int";
    int: bigint;
} | {
    __kind__: "nat";
    nat: bigint;
} | {
    __kind__: "float";
    float: number;
} | {
    __kind__: "bool";
    bool: boolean;
} | {
    __kind__: "null";
    null: null;
} | {
    __kind__: "text";
    text: string;
};
export enum DocumentKind {
    antrag = "antrag",
    formular = "formular",
    brief = "brief"
}
export enum Language {
    de = "de",
    ru = "ru",
    uk = "uk"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteDocument(id: DocumentId): Promise<Result_2>;
    execute(qJson: string): Promise<Result__1>;
    /**
     * / Generate a document of the requested kind in the requested language from
     * / the caller's description or capture text, store it for the caller, and
     * / return the stored view. Anonymous-callable. One call creates exactly one
     * / document (not idempotent). See `types/documents.mo` for validation rules.
     */
    generateDocument(request: GenerateDocumentRequest): Promise<Result_1>;
    getApiDoc(): Promise<string>;
    getCallerUserRole(): Promise<UserRole>;
    getDocument(id: DocumentId): Promise<Result_1>;
    isCallerAdmin(): Promise<boolean>;
    listDocuments(): Promise<Array<DocumentView>>;
    schema(): Promise<string>;
    /**
     * / Translate `text` from `source` to `target` (German, Russian, Ukrainian).
     * / Anonymous-callable. See `types/translation.mo` for validation rules.
     */
    translate(text: string, source: Language, target: Language): Promise<Result>;
}
