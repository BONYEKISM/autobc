import crypto from "node:crypto";

export type ElectronicInvoicePayload = {
  invoiceNumber: string;
  customer: unknown;
  lines: unknown[];
  currency: string;
  totalAmount: number;
  issueDate: string;
  dueDate: string;
};

export type ElectronicSubmissionResult =
  | { status: "submitted" | "accepted"; providerReference: string; responsePayload: unknown }
  | { status: "rejected" | "failed"; validationErrors: string[]; responsePayload?: unknown };

export interface ElectronicInvoiceProvider {
  submit(payload: ElectronicInvoicePayload): Promise<ElectronicSubmissionResult>;
}

export function payloadHash(payload: ElectronicInvoicePayload) {
  return crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

export class QontoElectronicInvoiceProvider implements ElectronicInvoiceProvider {
  constructor(
    private readonly apiUrl: string,
    private readonly apiKey: string,
  ) {}

  async submit(payload: ElectronicInvoicePayload): Promise<ElectronicSubmissionResult> {
    const response = await fetch(this.apiUrl, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30000),
    });

    const responsePayload = await response.json().catch(() => null);
    if (!response.ok) {
      const message =
        typeof responsePayload === "object" && responsePayload !== null
          ? JSON.stringify(responsePayload)
          : `HTTP ${response.status}`;
      return { status: "failed", validationErrors: [message], responsePayload };
    }

    const reference =
      typeof responsePayload === "object" &&
      responsePayload !== null &&
      "id" in responsePayload &&
      typeof responsePayload.id === "string"
        ? responsePayload.id
        : "";

    if (!reference) {
      return { status: "failed", validationErrors: ["Provider response did not contain an invoice reference"] , responsePayload };
    }

    return { status: "submitted", providerReference: reference, responsePayload };
  }
}
