export interface InsuranceQuoteRequest {
  sequenceNumber: string;
  insuranceType: InsuranceType;
}

export interface InsuranceQuote {
  companyId: number;
  companyName: string;
  insuranceType: InsuranceType;
  price: number;
}

export enum InsuranceType {
  TPL = 1,
  Comprehensive = 2,
}