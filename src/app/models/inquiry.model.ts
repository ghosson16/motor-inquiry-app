export interface InquiryRequest {
  nationalId: string | null;
  dateOfBirth: string | null;
  sequenceNumber?: string | null;
  plateNumbers?: string | null;
  plateLetters?: string | null;
}

export interface ApiResponse<T> {
  isSuccess: boolean;
  message: string | null;
  data: T | null;
  errors: string[] | null;
}

export interface InquiryResponse {
  citizen: citizen;
  addresses: address[];
  vehicle: vehicle;
}

export interface citizen {
  nationalId: string;
  dateOfBirth: string;
  fullName: string;
  gender: string;
  nationality: string;
}

export interface address {
  street: string;
  city: string;
  buildingNumber: string;
}

export interface vehicle {
  sequenceNumber: string;
  plateNumbers: string;
  plateLetters: string;
  make: string;
  model: string;
  modelYear: string;
  color: string;
  chassisNumber: string;
}
