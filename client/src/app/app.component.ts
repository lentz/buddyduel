import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';

import { NavComponent } from './nav/nav.component';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NavComponent, RouterOutlet],
})
export class AppComponent implements OnInit {
  private titleService = inject(Title);
  toastService = inject(ToastService);

  ngOnInit(): void {
    this.titleService.setTitle('BuddyDuel');
  }
}
