export interface InsuranceQuoteRequest {
  sequenceNumber: string;
  insuranceType: number;
}

export interface InsuranceQuote {
  companyId: number;
  companyName: string;
  insuranceType: number;
  price: number;
}

export enum InsuranceType {
  TPL = 1,
  Comprehensive = 2,
}