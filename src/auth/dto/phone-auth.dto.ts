export interface PhoneAuthDto {
  phoneNumber: string;
  fullName?: string;
  mode: 'login' | 'signup';
}
