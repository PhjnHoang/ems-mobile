export interface User {
  id: number;
  uid: string;
  slug: string;
  username: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  phoneNumber: string | null;
  address: string | null;
  gender: string | null;
  dateOfBirth: string | null;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface VerifyData {
  email: string;
  verificationCode: string;
}
