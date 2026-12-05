import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { NgClass, DecimalPipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';

import { RecordPipe } from '../shared/record.pipe';
import { ToastService } from '../toast.service';
import { WinPercentagePipe } from '../shared/win-percentage.pipe';

import { UserProfileService } from './user-profile.service';

@Component({
  imports: [
    NgClass,
    FormsModule,
    DecimalPipe,
    CurrencyPipe,
    RecordPipe,
    WinPercentagePipe,
  ],
  providers: [UserProfileService],
  selector: 'app-user-profile',
  styleUrls: ['./user-profile.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-profile.component.html',
})
export class UserProfileComponent implements OnInit {
  private titleService = inject(Title);
  private toastr = inject(ToastService);
  private userProfileService = inject(UserProfileService);

  record = signal({ wins: 0, losses: 0, pushes: 0 });
  winnings = signal(0);
  reminderEmails = signal(false);

  ngOnInit() {
    this.titleService.setTitle('My Profile | BuddyDuel');
    this.userProfileService.getProfile().subscribe(
      (profile) => {
        this.record.set(profile.record);
        this.reminderEmails.set(profile.preferences.reminderEmails);
        this.winnings.set(profile.winnings);
      },
      () => {
        this.toastr.error('Failed to load user profile');
      },
    );
  }

  savePreferences() {
    this.userProfileService
      .updateProfile({ reminderEmails: this.reminderEmails() })
      .subscribe(
        () => this.toastr.success('Preferences saved'),
        () => this.toastr.error('Failed to save preferences'),
      );
  }
}
