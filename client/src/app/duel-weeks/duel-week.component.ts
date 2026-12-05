import { CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { EMPTY } from 'rxjs';
import { catchError, switchMap, tap } from 'rxjs/operators';

import { AuthService } from '../auth/auth.service';
import { DuelsService } from '../duels/duels.service';
import { RecordPipe } from '../shared/record.pipe';
import { ToastService } from '../toast.service';
import { DuelWeeksService } from './duel-weeks.service';
import { DuelWeek } from './duel-week';
import { Game } from './game';
import { GameComponent } from './game.component';

@Component({
  selector: 'duel-week',
  providers: [AuthService, DuelsService, DuelWeeksService],
  templateUrl: './duel-week.component.html',
  styleUrls: ['./duel-week.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, NgClass, GameComponent, CurrencyPipe, RecordPipe],
})
export class DuelWeekComponent implements OnInit {
  private duelsService = inject(DuelsService);
  private duelWeeksService = inject(DuelWeeksService);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);
  private titleService = inject(Title);
  private toastr = inject(ToastService);
  private authService = inject(AuthService);

  duelWeek = signal<DuelWeek | undefined>(undefined);
  loading = signal(true);
  math = Math;

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params: ParamMap) => {
          this.loading.set(true);
          const id = params.get('id');
          if (!id) {
            return EMPTY;
          }
          return this.duelWeeksService.getDuelWeek(id).pipe(
            tap((duelWeek) => {
              this.loading.set(false);
              this.titleService.setTitle(
                `${duelWeek.sport} ${duelWeek.description} vs. ${this.opponentName(duelWeek)} | BuddyDuel`,
              );
            }),
            catchError((err) => {
              this.loading.set(false);
              this.toastr.error(err.error?.message ?? err.statusText);
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((duelWeek) => this.duelWeek.set(duelWeek));
  }

  save(duelWeek: DuelWeek) {
    this.duelWeeksService.updateDuelWeek(duelWeek).subscribe({
      next: () => {
        this.toastr.success('Picks locked in!');
        this.duelWeek.update((current) =>
          current
            ? {
                ...current,
                games: current.games.map((game) => ({
                  ...game,
                  updated: false,
                })),
              }
            : current,
        );
      },
      error: () => this.toastr.error('Failed to save picks'),
    });
  }

  updateGame(index: number, game: Game): void {
    this.duelWeek.update((current) =>
      current
        ? {
            ...current,
            games: current.games.map((currentGame, currentIndex) =>
              currentIndex === index ? game : currentGame,
            ),
          }
        : current,
    );
  }

  canModifyPicks(duelWeek: DuelWeek): boolean {
    return (
      this.isPicker(duelWeek) &&
      duelWeek.games.some((game) => {
        return (!game.selectedTeam && !Game.hasStarted(game)) || game.updated;
      })
    );
  }

  isPicker(duelWeek: DuelWeek): boolean {
    return duelWeek.picker.id === this.authService.getUser().id;
  }

  pickedBy(duelWeek: DuelWeek): string {
    return this.isPicker(duelWeek) ? 'You' : duelWeek.picker.name;
  }

  opponentName(duelWeek: DuelWeek): string {
    return this.duelsService.opponentForPlayers(duelWeek.players).name;
  }

  isWinner(duelWeek: DuelWeek): boolean {
    if (duelWeek.winnings === 0) {
      return true;
    }
    return (
      (this.isPicker(duelWeek) && duelWeek.winnings > 0) ||
      (!this.isPicker(duelWeek) && duelWeek.winnings < 0)
    );
  }

  hasResults(duelWeek: DuelWeek): boolean {
    const record = duelWeek.record;
    return record.wins + record.losses + record.pushes > 0;
  }
}
