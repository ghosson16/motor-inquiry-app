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
  citizen: Citizen;
  addresses: Address[];
  vehicle: Vehicle;
}

export interface Citizen {
  nationalId: string;
  dateOfBirth: string;
  fullName: string;
  gender: string;
  nationality: string;
}

export interface Address {
  street: string;
  city: string;
  buildingNumber: string;
}

export interface Vehicle {
  sequenceNumber: string;
  plateNumbers: string;
  plateLetters: string;
  make: string;
  model: string;
  modelYear: number;
  color: string;
  chassisNumber: string;
}
