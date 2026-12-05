import { NgClass, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { Game } from './game';
import { PointSpread } from './point-spread.pipe';

@Component({
  selector: 'duel-game',
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgClass, DatePipe, PointSpread],
})
export class GameComponent {
  game = input.required<Game>();
  isPicker = input.required<boolean>();
  gameChange = output<Game>();

  isReadOnly(): boolean {
    return (
      !this.isPicker() ||
      Game.hasStarted(this.game()) ||
      this.selectionSaved() ||
      this.game().homeSpread === undefined
    );
  }

  pick(team: string): void {
    this.gameChange.emit({
      ...this.game(),
      updated: true,
      selectedTeam: team,
    });
  }

  clear(): void {
    this.gameChange.emit({ ...this.game(), selectedTeam: undefined });
  }

  showClear(): boolean {
    return this.game().updated && this.game().selectedTeam !== undefined;
  }

  isSelected(team: string): boolean {
    return this.game().selectedTeam === team;
  }

  logoPath(teamName: string): string {
    return `assets/team-logos/${teamName
      .replace(/\s+/g, '-')
      .toLowerCase()}.png`;
  }

  private selectionSaved(): boolean {
    return (
      this.game().selectedTeam !== undefined &&
      this.game().selectedTeam !== '' &&
      !this.game().updated
    );
  }
}
