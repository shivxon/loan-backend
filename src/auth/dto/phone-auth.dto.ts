export interface PhoneAuthDto {
  phoneNumber: string;
  fullName?: string;
  mode: 'login' | 'signup';
}

export interface VerifyPhoneOtpDto extends PhoneAuthDto {
  otp: string;
}

export interface RefreshSessionDto {
  refreshToken: string;
}
