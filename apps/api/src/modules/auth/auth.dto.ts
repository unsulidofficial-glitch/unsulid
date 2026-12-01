import { IsString, IsNotEmpty, Matches, IsOptional, ValidateIf, MaxLength } from 'class-validator';

export class GoogleTokenDto {
  @IsString()
  @IsNotEmpty({ message: 'Google ID token is required' })
  idToken: string;
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Full name cannot exceed 100 characters' })
  name?: string;

  @IsOptional()
  @ValidateIf((o) => o.phone !== undefined && o.phone !== null && o.phone.trim() !== '')
  @IsString()
  @Matches(/^(\+91[\-\s]?)?[6789]\d{9}$/, {
    message: 'Please enter a valid 10-digit Indian mobile number',
  })
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'Address cannot exceed 300 characters' })
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'City cannot exceed 100 characters' })
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'State cannot exceed 100 characters' })
  state?: string;

  @IsOptional()
  @ValidateIf((o) => o.pinCode !== undefined && o.pinCode !== null && o.pinCode.trim() !== '')
  @IsString()
  @Matches(/^[1-9][0-9]{5}$/, {
    message: 'Please enter a valid 6-digit Indian PIN code',
  })
  pinCode?: string;
}
