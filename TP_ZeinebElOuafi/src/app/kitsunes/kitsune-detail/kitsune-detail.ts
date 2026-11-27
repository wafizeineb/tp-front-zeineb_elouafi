import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GestionKitsunes } from '../gestion-kitsunes';

@Component({
  selector: 'app-kitsune-detail',
  imports: [],
  templateUrl: './kitsune-detail.html',
  styleUrl: './kitsune-detail.css',
})
export class KitsuneDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private gestionKitsunes = inject(GestionKitsunes);
  private router = inject(Router);

  private id = signal<number>(0);
  protected kitsune = computed(() =>
    this.gestionKitsunes.kitsunes().find((k) => k.id === this.id())
  );

  protected readonly chanceBoost = 20;
  protected readonly essaisMax = 3;
  protected boostAuChargement = signal(false);
  protected echecs = signal(0);
  protected message = signal('');

  protected boutonDesactive = computed(
    () =>
      this.boostAuChargement() ||
      this.echecs() >= this.essaisMax
  );

  ngOnInit(): void {
    this.id.set(Number(this.route.snapshot.paramMap.get('id')));
    if (!this.kitsune()) {this.router.navigate(['/kitsune-introuvable']);
      return;
    }
    this.boostAuChargement.set(this.kitsune()?.boost === true);
  }

  protected tenterBoost(): void {
    const tirage = Math.random() * 100;
    if (tirage < this.chanceBoost) {
      this.gestionKitsunes.booster(this.id());
      this.message.set('Boost réussi ! ');
    } else {
      this.echecs.update((n) => n + 1);
      const restants = this.essaisMax - this.echecs();
      this.message.set(
        restants > 0
          ? `Raté... encore ${restants} essai(s).`
          : "Plus aucun essai : le boost a échoué 3 fois d'affilée."
      );
    }
  }
}
