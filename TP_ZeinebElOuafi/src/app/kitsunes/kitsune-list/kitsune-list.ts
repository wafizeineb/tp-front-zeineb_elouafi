import { Component, inject } from '@angular/core';
import { GestionKitsunes } from '../gestion-kitsunes';
import { KitsuneCarte } from '../kitsune-carte/kitsune-carte';

@Component({
  selector: 'app-kitsune-list',
  imports: [KitsuneCarte],
  templateUrl: './kitsune-list.html',
  styleUrl: './kitsune-list.css',
})
export class KitsuneList {
  private gestionKitsunes = inject(GestionKitsunes);
  protected kitsunes = this.gestionKitsunes.kitsunes;
}
