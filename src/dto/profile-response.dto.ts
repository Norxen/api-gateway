export class ProfileResponseDto {
  userId: number;
  username: string;
  profile: {
    firstName: string | null;
    lastName: string | null;
    bio: string | null;
    avatarUrl: string | null;
  } | null;
}
