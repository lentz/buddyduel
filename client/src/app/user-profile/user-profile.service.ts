import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface UserProfile {
  record: {
    losses: number;
    pushes: number;
    wins: number;
  };
  winnings: number;
}

@Injectable()
export class UserProfileService {
  private http = inject(HttpClient);

  private profileURL = 'api/profile';

  getProfile() {
    return this.http.get<UserProfile>(this.profileURL);
  }

}
