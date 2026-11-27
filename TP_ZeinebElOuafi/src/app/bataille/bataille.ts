import { Component, computed, inject, signal } from '@angular/core';
import { GestionKitsunes } from '../kitsunes/gestion-kitsunes';
import { Kitsune } from '../kitsunes/kitsune';

interface Combattant {
  kitsune: Kitsune;
  pv: number;
}

@Component({
  selector: 'app-bataille',
  imports: [],
  templateUrl: './bataille.html',
  styleUrl: './bataille.css',
})
export class Bataille {
  private gestionKitsunes = inject(GestionKitsunes);

  protected disponibles = computed(() =>
    this.gestionKitsunes.kitsunes().filter((k) => !k.enRepos)
  );
  protected kitsunes = this.gestionKitsunes.kitsunes;

  protected selection = signal<number[]>([]);
  protected combattants = computed(() =>
    this.disponibles().filter((k) => this.selection().includes(k.id))
  );

  protected enCours = signal(false);
  protected resultat = signal('');

  protected estSelectionne(id: number): boolean {
    return this.selection().includes(id);
  }

  protected choisir(id: number): void {
    if (!this.disponibles().some((k) => k.id === id)) {
      return;
    }
    if (this.estSelectionne(id)) {
      this.selection.update((ids) => ids.filter((i) => i !== id));
    } else if (this.selection().length < 2) {
      this.selection.update((ids) => [...ids, id]);
    }
    this.resultat.set('');
  }

  protected lancerCombat(): void {
    const [a, b] = this.combattants();
    this.enCours.set(true);
    this.resultat.set('');

    const gagnant = this.simulerCombat(a, b);
    const perdant = gagnant.id === a.id ? b : a;

    setTimeout(() => {
      this.resultat.set(`${gagnant.nom} a gagné contre ${perdant.nom} !`);
      this.gestionKitsunes.terminerCombat(gagnant.id, perdant.id);
      this.selection.set([]);
      this.enCours.set(false);
    }, 3000);
  }

  private simulerCombat(a: Kitsune, b: Kitsune): Kitsune {
    const c1: Combattant = { kitsune: a, pv: a.boost ? a.pv * 2 : a.pv };
    const c2: Combattant = { kitsune: b, pv: b.boost ? b.pv * 2 : b.pv };

    let attaquant: Combattant;
    let defenseur: Combattant;
    if (a.vitesse > b.vitesse || (a.vitesse === b.vitesse && Math.random() < 0.5)) {
      attaquant = c1;
      defenseur = c2;
    } else {
      attaquant = c2;
      defenseur = c1;
    }

    while (attaquant.pv > 0 && defenseur.pv > 0) {
      defenseur.pv -= Math.max(1, attaquant.kitsune.force);
      const temp = attaquant;
      attaquant = defenseur;
      defenseur = temp;
    }

    return c1.pv > 0 ? a : b;
  }
}
